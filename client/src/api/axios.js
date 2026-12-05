import axios from 'axios'

const api = axios.create({ baseURL: '/api', withCredentials: true })

api.interceptors.request.use(config => {
  const token = localStorage.getItem('proofpass_token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

api.interceptors.response.use(
  r => r,
  async err => {
    const original = err.config
    const isAuthenticationAttempt = ['/auth/login', '/auth/register', '/auth/refresh'].some(path => original?.url?.startsWith(path))
    if (err.response?.status === 401 && original && !original._retry && !isAuthenticationAttempt) {
      original._retry = true
      try {
        const { data } = await api.post('/auth/refresh')
        localStorage.setItem('proofpass_token', data.accessToken)
        original.headers.Authorization = `Bearer ${data.accessToken}`
        return api(original)
      } catch {
        localStorage.removeItem('proofpass_token')
        localStorage.removeItem('proofpass_user')
        window.dispatchEvent(new Event('proofpass:session-expired'))
      }
    }
    return Promise.reject(err)
  }
)

export default api
