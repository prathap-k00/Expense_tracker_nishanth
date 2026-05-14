import { motion } from 'framer-motion'
import { ArrowRight, KeyRound } from 'lucide-react'
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import Button from '../components/ui/Button'
import GlassCard from '../components/ui/GlassCard'
import { useAuth } from '../context/AuthContext'

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('')
  const [otp, setOtp] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [otpSent, setOtpSent] = useState(false)
  const { sendForgotOtp, resetPassword } = useAuth()
  const navigate = useNavigate()

  const submit = async (e) => {
    e.preventDefault()
    setError('')
    setSuccess('')
    try {
      if (!otpSent) {
        await sendForgotOtp(email)
        setOtpSent(true)
        setSuccess('If that email is registered, we have sent an OTP. Please check your console.')
      } else {
        await resetPassword({ email, otp, new_password: newPassword })
        setSuccess('Password reset successfully. You can now login.')
        setTimeout(() => navigate('/login'), 2000)
      }
    } catch (err) {
      setError(err?.response?.data?.error || (otpSent ? 'Invalid OTP or reset failed' : 'Unable to send OTP'))
    }
  }

  return (
    <main className="relative min-h-screen overflow-hidden bg-finance-bg bg-gradient-mesh flex items-center justify-center px-4 py-16">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top,_rgba(236,72,153,0.18),_transparent_55%)]" />
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="relative w-full max-w-md">
        <GlassCard className="p-8 border border-white/[0.1] shadow-glow">
          <div className="mb-8 flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-pink-500 to-rose-500 shadow-glow-sm">
              <KeyRound className="h-6 w-6 text-white" />
            </div>
            <div>
              <p className="text-xs uppercase tracking-[0.3em] text-pink-200/80">FinanceOS</p>
              <h1 className="text-2xl font-semibold tracking-tight">Reset password</h1>
            </div>
          </div>

          <form onSubmit={submit} className="space-y-4">
            {error ? (
              <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-3 py-2 text-sm text-rose-100">
                {error}
              </div>
            ) : null}
            
            {success ? (
              <div className="rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-3 py-2 text-sm text-emerald-100 mb-4">
                {success}
              </div>
            ) : null}

            <label className="space-y-1.5 text-xs text-finance-muted block">
              Email
              <input
                className="w-full rounded-xl border border-white/[0.08] bg-white/[0.04] px-3 py-2.5 text-sm text-white focus:border-pink-400/40 focus:outline-none focus:ring-2 focus:ring-pink-500/25 disabled:opacity-50"
                placeholder="you@company.com"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={otpSent}
                required
              />
            </label>
            
            {otpSent && (
              <>
                <label className="space-y-1.5 text-xs text-finance-muted block">
                  Verification OTP
                  <input
                    className="w-full rounded-xl border border-white/[0.08] bg-white/[0.04] px-3 py-2.5 text-sm text-white focus:border-pink-400/40 focus:outline-none focus:ring-2 focus:ring-pink-500/25"
                    placeholder="123456"
                    type="text"
                    value={otp}
                    onChange={(e) => setOtp(e.target.value)}
                    required
                  />
                </label>
                <label className="space-y-1.5 text-xs text-finance-muted block">
                  New Password
                  <input
                    className="w-full rounded-xl border border-white/[0.08] bg-white/[0.04] px-3 py-2.5 text-sm text-white focus:border-pink-400/40 focus:outline-none focus:ring-2 focus:ring-pink-500/25"
                    placeholder="••••••••"
                    type="password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    required
                  />
                </label>
              </>
            )}

            <Button type="submit" className="w-full justify-center gap-2 mt-2 !bg-pink-500 hover:!bg-pink-600">
              {otpSent ? 'Reset Password' : 'Send Reset OTP'} <ArrowRight className="h-4 w-4" />
            </Button>
          </form>

          <p className="mt-6 text-center text-sm text-finance-muted">
            Remembered your password?{' '}
            <Link className="text-pink-400 hover:text-white font-medium" to="/login">
              Sign in
            </Link>
          </p>
        </GlassCard>
      </motion.div>
    </main>
  )
}
