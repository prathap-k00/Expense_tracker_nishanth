import axios from 'axios'
import { useAdminAuth } from '../store/authStore'

const baseURL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/admin'

const client = axios.create({ baseURL })

client.interceptors.request.use((config) => {
  const key = useAdminAuth.getState().apiKey
  if (key) config.headers['X-Admin-Key'] = key
  return config
})

export default client
