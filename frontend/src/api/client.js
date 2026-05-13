import axios from 'axios'

const client = axios.create({
  baseURL: 'http://localhost:5000/api'
})

client.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

client.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 403) {
      const msg = String(err.response?.data?.error || '').toLowerCase()
      if (msg.includes('suspended')) {
        localStorage.removeItem('token')
        localStorage.removeItem('financeos_user')
        if (!window.location.pathname.startsWith('/login')) {
          window.location.assign('/login')
        }
      }
    }
    return Promise.reject(err)
  }
)

export default client
