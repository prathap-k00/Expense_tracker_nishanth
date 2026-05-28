from datetime import datetime, timedelta
from flask import Blueprint, jsonify, request
from flask_jwt_extended import create_access_token, get_jwt_identity, jwt_required
from flask_mail import Message
import random
from ..extensions import db, mail
from ..models import User, OTPVerification

auth_bp = Blueprint("auth", __name__, url_prefix="/api/auth")

def send_otp_email(email, otp_code, purpose):
    subject = "Your FinanceOS Verification Code"
    if purpose == 'register':
        body = f"Welcome to FinanceOS! Use the code {otp_code} to complete your registration."
    elif purpose == 'forgot_password':
        body = f"You requested a password reset. Use the code {otp_code} to reset your password."
    else:
        body = f"Your verification code is: {otp_code}"

    try:
        msg = Message(subject, recipients=[email], body=body)
        mail.send(msg)
        print(f"Flask-Mail: Successfully sent OTP to {email}")
    except Exception as e:
        print(f"Flask-Mail Error: Failed to send OTP to {email}. Error: {e}")
        # In a production environment, you might want to raise this so the user knows
        # the email failed to send, or handle it differently.
        pass

def generate_otp():
    return str(random.randint(100000, 999999))

@auth_bp.post("/send-otp-register")
def send_otp_register():
    data = request.get_json() or {}
    email = (data.get("email") or "").strip().lower()
    if not email or "@" not in email or "." not in email:
        return jsonify({"error": "Enter a valid email address"}), 400
        
    if User.query.filter_by(email=email).first():
        return jsonify({"error": "Email already exists"}), 400
        
    otp_code = generate_otp()
    print("otp:",otp_code)
    expires_at = datetime.utcnow() + timedelta(minutes=10)
    
    # Delete any existing OTP for this email and purpose
    OTPVerification.query.filter_by(email=email, purpose="register").delete()
    
    otp_record = OTPVerification(email=email, otp_code=otp_code, purpose="register", expires_at=expires_at)
    db.session.add(otp_record)
    db.session.commit()
    
    send_otp_email(email, otp_code, "register")
    
    return jsonify({"message": "OTP sent successfully"}), 200

@auth_bp.post("/register")
def register():
    data = request.get_json() or {}
    email = (data.get("email") or "").strip().lower()
    otp_code = data.get("otp")
    
    if not email or not otp_code:
        return jsonify({"error": "Email and OTP are required"}), 400
        
    if User.query.filter_by(email=email).first():
        return jsonify({"error": "Email already exists"}), 400
        
    # Verify OTP
    otp_record = OTPVerification.query.filter_by(email=email, otp_code=otp_code, purpose="register").first()
    if not otp_record or otp_record.expires_at < datetime.utcnow():
        return jsonify({"error": "Invalid or expired OTP"}), 400
        
    user = User(email=email, full_name=data.get("full_name", ""))
    user.set_password(data.get("password", ""))
    db.session.add(user)
    
    # Delete OTP after successful use
    db.session.delete(otp_record)
    db.session.commit()
    return jsonify({"message": "Registered successfully"}), 201

@auth_bp.post("/send-otp-forgot")
def send_otp_forgot():
    data = request.get_json() or {}
    email = (data.get("email") or "").strip().lower()
    
    if not email:
        return jsonify({"error": "Email is required"}), 400
        
    user = User.query.filter_by(email=email).first()
    if not user:
        # Don't reveal that the user does not exist
        return jsonify({"message": "If that email is registered, we have sent an OTP."})
        
    otp_code = generate_otp()
    print("otp:",otp_code)
    expires_at = datetime.utcnow() + timedelta(minutes=10)
    
    OTPVerification.query.filter_by(email=email, purpose="forgot_password").delete()
    
    otp_record = OTPVerification(email=email, otp_code=otp_code, purpose="forgot_password", expires_at=expires_at)
    db.session.add(otp_record)
    db.session.commit()
    
    send_otp_email(email, otp_code, "forgot_password")
    
    return jsonify({"message": "If that email is registered, we have sent an OTP."})

@auth_bp.post("/reset-password")
def reset_password():
    data = request.get_json() or {}
    email = (data.get("email") or "").strip().lower()
    otp_code = data.get("otp")
    new_password = data.get("new_password")
    
    if not email or not otp_code or not new_password:
        return jsonify({"error": "Email, OTP, and new password are required"}), 400
        
    if len(new_password) < 6:
        return jsonify({"error": "New password must be at least 6 characters."}), 400
        
    user = User.query.filter_by(email=email).first()
    if not user:
        return jsonify({"error": "Invalid or expired OTP"}), 400
        
    # Verify OTP
    otp_record = OTPVerification.query.filter_by(email=email, otp_code=otp_code, purpose="forgot_password").first()
    if not otp_record or otp_record.expires_at < datetime.utcnow():
        return jsonify({"error": "Invalid or expired OTP"}), 400
        
    user.set_password(new_password)
    db.session.delete(otp_record)
    db.session.commit()
    
    return jsonify({"message": "Password reset successfully. You can now login."})

@auth_bp.post("/login")
def login():
    data = request.get_json() or {}
    user = User.query.filter_by(email=data.get("email")).first()
    if not user or not user.check_password(data.get("password", "")):
        return jsonify({"error": "Invalid credentials"}), 401
    if user.role == "suspended":
        return jsonify({"error": "This account has been suspended. Contact support if you need help."}), 403
    token = create_access_token(identity=str(user.id))
    return jsonify({"access_token": token, "user": {"id": user.id, "name": user.full_name, "email": user.email}})

@auth_bp.get("/me")
@jwt_required()
def me():
    user = User.query.get_or_404(int(get_jwt_identity()))
    return jsonify({"id": user.id, "name": user.full_name, "email": user.email, "role": user.role})

@auth_bp.patch("/me")
@jwt_required()
def update_me():
    user = User.query.get_or_404(int(get_jwt_identity()))
    data = request.get_json() or {}
    full_name = (data.get("full_name") or data.get("name") or "").strip()
    email = (data.get("email") or "").strip().lower()

    if len(full_name) < 2:
        return jsonify({"error": "Full name must be at least 2 characters."}), 400
    if "@" not in email or "." not in email:
        return jsonify({"error": "Enter a valid email address."}), 400

    existing = User.query.filter(User.email == email, User.id != user.id).first()
    if existing:
        return jsonify({"error": "Email already exists"}), 400

    user.full_name = full_name
    user.email = email
    db.session.commit()
    return jsonify({"id": user.id, "name": user.full_name, "email": user.email, "role": user.role})

@auth_bp.post("/change-password")
@jwt_required()
def change_password():
    user = User.query.get_or_404(int(get_jwt_identity()))
    data = request.get_json() or {}
    current_password = data.get("current_password") or ""
    new_password = data.get("new_password") or ""

    if not user.check_password(current_password):
        return jsonify({"error": "Current password is incorrect."}), 400
    if len(new_password) < 6:
        return jsonify({"error": "New password must be at least 6 characters."}), 400
    if current_password == new_password:
        return jsonify({"error": "New password must be different from the current password."}), 400

    user.set_password(new_password)
    db.session.commit()
    return jsonify({"message": "Password updated"})
