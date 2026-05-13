import { createContext, useContext, useEffect, useState } from 'react'
import client from '../api/client'

const USER_KEY = 'financeos_user'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)

  useEffect(() => {
    try {
      const raw = localStorage.getItem(USER_KEY)
      if (raw) setUser(JSON.parse(raw))
    } catch {
      /* ignore */
    }
  }, [])

  const register = async ({ full_name, email, password }) => {
    await client.post('/auth/register', { full_name, email, password })
  }

  const login = async (email, password) => {
    const { data } = await client.post('/auth/login', { email, password })
    localStorage.setItem('token', data.access_token)
    const normalized = {
      ...data.user,
      name: data.user?.name || data.user?.full_name,
      email: data.user?.email || email,
    }
    localStorage.setItem(USER_KEY, JSON.stringify(normalized))
    setUser(normalized)
  }

  const logout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem(USER_KEY)
    setUser(null)
  }

  return (
    <AuthContext.Provider value={{ user, register, login, logout }}>{children}</AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)
