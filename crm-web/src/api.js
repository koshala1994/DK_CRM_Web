import axios from 'axios'

const api = axios.create({ baseURL: import.meta.env.VITE_API_URL })

api.interceptors.request.use((cfg) => {
  const t = localStorage.getItem('token')
  if (t) cfg.headers.Authorization = `Bearer ${t}`
  cfg.headers.Accept = 'application/json'
  return cfg
})

api.interceptors.response.use(
  (r) => r,
  (e) => {
    const isLogin = e.config?.url?.includes('/login')
    if (e.response?.status === 401 && !isLogin) {
      localStorage.removeItem('token')
      if (window.location.pathname !== '/login') window.location.replace('/login')
    }
    return Promise.reject(e)
  }
)

export default api