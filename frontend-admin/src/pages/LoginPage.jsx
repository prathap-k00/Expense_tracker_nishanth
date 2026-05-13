import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { KeyRound, Shield } from 'lucide-react'
import axios from 'axios'
import Button from '../components/ui/Button'
import GlassCard from '../components/ui/GlassCard'
import { useAdminAuth } from '../store/authStore'

const base = import.meta.env.VITE_API_URL?.replace(/\/api\/admin\/?$/, '') || 'http://localhost:5000'

export default function LoginPage() {
  const [key, setKey] = useState('')
  const [err, setErr] = useState('')
  const [loading, setLoading] = useState(false)
  const setApiKey = useAdminAuth((s) => s.setApiKey)
  const navigate = useNavigate()

  const submit = async (e) => {
    e.preventDefault()
    setErr('')
    setLoading(true)
    try {
      const { data } = await axios.post(`${base}/api/admin/auth/verify`, { api_key: key.trim() })
      if (!data.ok) throw new Error('Invalid key')
      setApiKey(key.trim())
      navigate('/')
    } catch {
      setErr('Invalid admin API key. Set ADMIN_API_KEY on the server and paste it here.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="min-h-screen flex items-center justify-center px-4 bg-admin-bg bg-gradient-mesh">
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-md">
        <GlassCard className="p-8 border border-white/[0.1] shadow-glow">
          <div className="flex items-center gap-3 mb-8">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-primary">
              <Shield className="h-6 w-6 text-white" />
            </div>
            <div>
              <p className="text-xs uppercase tracking-[0.25em] text-indigo-200/90">FinanceOS</p>
              <h1 className="text-2xl font-semibold">Admin Console</h1>
            </div>
          </div>
          <form onSubmit={submit} className="space-y-4">
            {err ? <p className="text-sm text-rose-300 bg-rose-500/10 border border-rose-500/30 rounded-xl px-3 py-2">{err}</p> : null}
            <label className="block space-y-1.5 text-xs text-admin-muted">
              Admin API key
              <div className="relative">
                <KeyRound className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-admin-muted" />
                <input
                  type="password"
                  className="w-full rounded-xl border border-white/[0.08] bg-white/[0.04] py-2.5 pl-10 pr-3 text-sm text-white focus:border-indigo-500/40 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                  placeholder="X-Admin-Key value"
                  value={key}
                  onChange={(e) => setKey(e.target.value)}
                  autoComplete="off"
                />
              </div>
            </label>
            <p className="text-[11px] text-admin-muted leading-relaxed">
              Default dev key is in <code className="text-indigo-200">.env.example</code> as <code className="text-indigo-200">ADMIN_API_KEY</code>. JWT users
              with role <code className="text-indigo-200">admin</code> may also call APIs with Bearer token.
            </p>
            <Button type="submit" className="w-full justify-center" disabled={loading}>
              {loading ? 'Verifying…' : 'Enter control center'}
            </Button>
          </form>
        </GlassCard>
      </motion.div>
    </main>
  )
}
