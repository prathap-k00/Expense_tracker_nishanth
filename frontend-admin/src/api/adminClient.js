import axios from 'axios'
import { useAdminAuth } from '../store/authStore'

/**
 * When VITE_API_URL is set, the browser calls that host directly.
 * Otherwise (typical local dev), use same-origin `/api/admin` so Vite can proxy to Flask (see vite.config.js).
 */
export const ADMIN_API_BASE = (import.meta.env.VITE_API_URL || '/api/admin').replace(/\/+$/, '')

const client = axios.create({ baseURL: ADMIN_API_BASE })

client.interceptors.request.use((config) => {
  const key = useAdminAuth.getState().apiKey
  if (key) config.headers['X-Admin-Key'] = key
  return config
})

export default client
