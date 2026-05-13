import { useState } from 'react'
import axios from 'axios'
import { KeyRound, Shield } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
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
            ? ` Check that Flask is running and the Vite proxy can reach it (${import.meta.env.VITE_PROXY_TARGET || 'http://127.0.0.1:5000'}).`
            : ''
          setErr(`Cannot reach the API (${ADMIN_API_BASE}).${hint}`)
        } else if (err.response?.status === 401) {
          setErr('Wrong API key. Use the same value as ADMIN_API_KEY on the server (see root .env.example).')
        } else {
          setErr(`Error: ${err.response?.status ?? err.message}`)
        }
      } else {
        setErr('Login failed.')
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-admin-bg px-4 text-white">
      <div className="w-full max-w-sm rounded-lg border border-white/10 bg-admin-card p-6 shadow-lg">
        <div className="mb-6 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-indigo-600">
            <Shield className="h-5 w-5" />
          </div>
          <div>
            <h1 className="font-semibold">FinanceOS Admin</h1>
            <p className="text-xs text-admin-muted">Sign in with your admin API key</p>
          </div>
        </div>
        <form onSubmit={submit} className="space-y-4">
          {err ? <p className="rounded border border-rose-500/40 bg-rose-500/10 px-3 py-2 text-sm text-rose-200">{err}</p> : null}
          <label className="block text-xs text-admin-muted">
            Admin API key
            <div className="relative mt-1">
              <KeyRound className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-admin-muted" />
              <input
                type="password"
                className="w-full rounded-lg border border-white/10 bg-admin-bg py-2 pl-9 pr-3 text-sm"
                placeholder="Paste key"
                value={key}
                onChange={(e) => setKey(e.target.value)}
                autoComplete="off"
              />
            </div>
          </label>
          <p className="text-[11px] text-admin-muted">Dev default is in <code className="text-indigo-300">.env.example</code> → ADMIN_API_KEY</p>
          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-indigo-600 py-2 text-sm font-medium text-white hover:bg-indigo-500 disabled:opacity-50"
          >
            {loading ? 'Signing in…' : 'Sign in'}
          </button>
        </form>
      </div>
    </main>
  )
}
