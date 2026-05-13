import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { KeyRound, Shield } from 'lucide-react'
import axios from 'axios'
import Button from '../components/ui/Button'
import GlassCard from '../components/ui/GlassCard'
import { ADMIN_API_BASE } from '../api/adminClient'
import { useAdminAuth } from '../store/authStore'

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
      const { data } = await axios.post(`${ADMIN_API_BASE}/auth/verify`, { api_key: key.trim() })
      if (!data.ok) throw new Error('Invalid key')
      setApiKey(key.trim(), { role: data.role, label: data.label || 'Administrator' })
      navigate('/')
    } catch (err) {
      if (axios.isAxiosError(err)) {
        if (err.code === 'ERR_NETWORK' || !err.response) {
          const hint = import.meta.env.DEV
            ? ` Dev mode uses the Vite proxy: browser → ${window.location.origin}/api/… → Flask (${import.meta.env.VITE_PROXY_TARGET || 'http://127.0.0.1:5000'}). Start Flask on that port, or set VITE_PROXY_TARGET in frontend-admin/.env. For a direct URL instead, set VITE_API_URL (e.g. http://127.0.0.1:5000/api/admin).`
            : ` Set VITE_API_URL when building if the API is not served from the same host.`
          setErr(`Cannot reach the admin API (${ADMIN_API_BASE}).${hint}`)
        } else if (err.response?.status === 401) {
          setErr(
            'Invalid admin API key. It must match ADMIN_API_KEY on the server. For local dev, copy the value from the project root .env.example (default: dev-financeos-admin-key) into your .env and restart the backend.'
          )
        } else {
          const hint = err.response?.data ? JSON.stringify(err.response.data) : err.message
          setErr(`Request failed (${err.response?.status ?? '?'}): ${hint}`)
        }
      } else {
        setErr('Invalid admin API key. Set ADMIN_API_KEY on the server and paste it here.')
      }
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
              <p className="text-xs uppercase tracking-[0.25em] text-indigo-200/90">FinanceOS Admin</p>
              <h1 className="text-2xl font-semibold tracking-tight">Control plane</h1>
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
              Default dev key is in the repo root <code className="text-indigo-200">.env.example</code> as{' '}
              <code className="text-indigo-200">ADMIN_API_KEY</code>. With <code className="text-indigo-200">npm run dev</code>, API calls go through the Vite
              proxy to Flask on <code className="text-indigo-200">127.0.0.1:5000</code> unless you set <code className="text-indigo-200">VITE_PROXY_TARGET</code> or{' '}
              <code className="text-indigo-200">VITE_API_URL</code>.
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
