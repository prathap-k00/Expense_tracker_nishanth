import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function SignupPage() {
  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const { register } = useAuth()
  const navigate = useNavigate()

  const submit = async (e) => {
    e.preventDefault()
    setError('')
    try {
      await register({ full_name: fullName, email, password })
      navigate('/login')
    } catch (err) {
      setError(err?.response?.data?.error || 'Unable to register')
    }
  }

  return (
    <main className="min-h-screen flex items-center justify-center">
      <form onSubmit={submit} className="bg-slate-800 p-6 rounded-lg w-full max-w-sm space-y-3">
        <h1 className="text-xl font-semibold">Create Account</h1>
        {error ? <p className="text-red-400 text-sm">{error}</p> : null}
        <input
          className="w-full text-black px-3 py-2 rounded"
          placeholder="Full Name"
          value={fullName}
          onChange={(e) => setFullName(e.target.value)}
          required
        />
        <input
          className="w-full text-black px-3 py-2 rounded"
          placeholder="Email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
        <input
          className="w-full text-black px-3 py-2 rounded"
          placeholder="Password"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />
        <button className="w-full bg-blue-600 px-3 py-2 rounded">Sign Up</button>
        <p className="text-sm text-slate-300">
          Already have an account? <Link className="text-blue-400" to="/login">Login</Link>
        </p>
      </form>
    </main>
  )
}
