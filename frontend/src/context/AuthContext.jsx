import { createContext, useContext, useState } from 'react'
import client from '../api/client'

const USER_KEY = 'financeos_user'

const AuthContext = createContext(null)

function getStoredUser() {
  try {
    const token = localStorage.getItem('token')
    const raw = localStorage.getItem(USER_KEY)
    return token && raw ? JSON.parse(raw) : null
  } catch {
    localStorage.removeItem('token')
    localStorage.removeItem(USER_KEY)
    return null
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(getStoredUser)
  const sendRegisterOtp = async (email) => {
    await client.post('/auth/send-otp-register', { email })
  }

  const register = async ({ full_name, email, password, otp }) => {
    await client.post('/auth/register', { full_name, email, password, otp })
  }

  const sendForgotOtp = async (email) => {
    await client.post('/auth/send-otp-forgot', { email })
  }

  const resetPassword = async ({ email, otp, new_password }) => {
    await client.post('/auth/reset-password', { email, otp, new_password })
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

  const updateProfile = async ({ full_name, email }) => {
    const { data } = await client.patch('/auth/me', { full_name, email })
    const normalized = {
      ...data,
      name: data.name || data.full_name,
      email: data.email,
    }
    localStorage.setItem(USER_KEY, JSON.stringify(normalized))
    setUser(normalized)
    return normalized
  }

  const changePassword = async ({ current_password, new_password }) => {
    await client.post('/auth/change-password', { current_password, new_password })
  }

  const logout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem(USER_KEY)
    setUser(null)
  }

  return (
    <AuthContext.Provider value={{ user, sendRegisterOtp, register, login, updateProfile, changePassword, sendForgotOtp, resetPassword, logout }}>{children}</AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)
