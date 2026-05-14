import { motion } from 'framer-motion'
import { ArrowRight, Sparkles, UserPlus } from 'lucide-react'
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import Button from '../components/ui/Button'
import GlassCard from '../components/ui/GlassCard'
import { useAuth } from '../context/AuthContext'

export default function SignupPage() {
  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [otp, setOtp] = useState('')
  const [otpSent, setOtpSent] = useState(false)
  const [error, setError] = useState('')
  const { register, sendRegisterOtp } = useAuth()
  const navigate = useNavigate()

  const submit = async (e) => {
    e.preventDefault()
    setError('')
    try {
      if (!otpSent) {
        await sendRegisterOtp(email)
        setOtpSent(true)
      } else {
        await register({ full_name: fullName, email, password, otp })
        navigate('/login')
      }
    } catch (err) {
      setError(err?.response?.data?.error || (otpSent ? 'Invalid OTP or registration failed' : 'Unable to send OTP'))
    }
  }

  return (
    <main className="relative min-h-screen overflow-hidden bg-finance-bg bg-gradient-mesh flex items-center justify-center px-4 py-16">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top,_rgba(124,58,237,0.18),_transparent_55%)]" />
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="relative w-full max-w-md">
        <GlassCard className="p-8 border border-white/[0.1] shadow-glow">
          <div className="mb-8 flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-primary shadow-glow-sm">
              <UserPlus className="h-6 w-6 text-white" />
            </div>
            <div>
              <p className="text-xs uppercase tracking-[0.3em] text-indigo-200/80">FinanceOS</p>
              <h1 className="text-2xl font-semibold tracking-tight">Create workspace</h1>
            </div>
          </div>

          <form onSubmit={submit} className="space-y-4">
            {error ? (
              <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-3 py-2 text-sm text-rose-100">
                {error}
              </div>
            ) : null}

            {otpSent && (
              <div className="rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-3 py-2 text-sm text-emerald-100 mb-4">
                An OTP has been sent to {email}
              </div>
            )}

            <label className="space-y-1.5 text-xs text-finance-muted block">
              Full name
              <input
                className="w-full rounded-xl border border-white/[0.08] bg-white/[0.04] px-3 py-2.5 text-sm text-white focus:border-indigo-400/40 focus:outline-none focus:ring-2 focus:ring-indigo-500/25 disabled:opacity-50"
                placeholder="Nisha Verma"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                disabled={otpSent}
                required
              />
            </label>
            <label className="space-y-1.5 text-xs text-finance-muted block">
              Email
              <input
                className="w-full rounded-xl border border-white/[0.08] bg-white/[0.04] px-3 py-2.5 text-sm text-white focus:border-indigo-400/40 focus:outline-none focus:ring-2 focus:ring-indigo-500/25 disabled:opacity-50"
                placeholder="you@company.com"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={otpSent}
                required
              />
            </label>
            <label className="space-y-1.5 text-xs text-finance-muted block">
              Password
              <input
                className="w-full rounded-xl border border-white/[0.08] bg-white/[0.04] px-3 py-2.5 text-sm text-white focus:border-indigo-400/40 focus:outline-none focus:ring-2 focus:ring-indigo-500/25 disabled:opacity-50"
                placeholder="••••••••"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={otpSent}
                required
              />
            </label>

            {otpSent && (
              <label className="space-y-1.5 text-xs text-finance-muted block">
                Verification OTP
                <input
                  className="w-full rounded-xl border border-white/[0.08] bg-white/[0.04] px-3 py-2.5 text-sm text-white focus:border-indigo-400/40 focus:outline-none focus:ring-2 focus:ring-indigo-500/25"
                  placeholder="123456"
                  type="text"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value)}
                  required
                />
              </label>
            )}

            <Button type="submit" className="w-full justify-center gap-2 mt-2">
              {otpSent ? 'Verify & Launch' : 'Send Verification OTP'} <ArrowRight className="h-4 w-4" />
            </Button>
          </form>

          <p className="mt-6 text-center text-sm text-finance-muted">
            Already have access?{' '}
            <Link className="text-indigo-300 hover:text-white font-medium" to="/login">
              Sign in
            </Link>
          </p>

          <div className="mt-8 flex items-center gap-2 rounded-2xl border border-violet-500/20 bg-violet-500/5 px-3 py-2 text-[11px] text-finance-muted">
            <Sparkles className="h-4 w-4 text-violet-300" />
            Premium onboarding walkthrough activates after first login.
          </div>
        </GlassCard>
      </motion.div>
    </main>
  )
}
