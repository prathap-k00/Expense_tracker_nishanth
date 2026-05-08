import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const { login } = useAuth()
  const navigate = useNavigate()

  const submit = async (e) => {
    e.preventDefault()
    setError('')
    try {
      await login(email, password)
      navigate('/')
    } catch (err) {
      setError(err?.response?.data?.error || 'Invalid credentials')
    }
  }

  return (
    <main className="min-h-screen flex items-center justify-center">
      <form onSubmit={submit} className="bg-slate-800 p-6 rounded-lg w-full max-w-sm space-y-3">
        <h1 className="text-xl font-semibold">Login</h1>
        {error ? <p className="text-red-400 text-sm">{error}</p> : null}
        <input className="w-full text-black px-3 py-2 rounded" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} />
        <input className="w-full text-black px-3 py-2 rounded" placeholder="Password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} />
        <button className="w-full bg-blue-600 px-3 py-2 rounded">Sign In</button>
        <p className="text-sm text-slate-300">
          New here? <Link className="text-blue-400" to="/signup">Create an account</Link>
        </p>
      </form>
    </main>
  )
}
