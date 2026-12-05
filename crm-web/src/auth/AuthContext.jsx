import { createContext, useContext, useEffect, useState } from 'react'
import api from '../api'

const AuthCtx = createContext(null)
export const useAuth = () => useContext(AuthCtx)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
  if (!localStorage.getItem('token')) { setLoading(false); return }
  api.get('/me')
    .then((r) => setUser(r.data))
    .catch(() => { localStorage.removeItem('token'); setUser(null) })
    .finally(() => setLoading(false))
}, [])

  const login = async (email, password) => {
    const { data } = await api.post('/login', { email, password })
    localStorage.setItem('token', data.token)
    setUser(data.user)
  }

  const logout = async () => {
    await api.post('/logout').catch(() => {})
    localStorage.removeItem('token')
    setUser(null)
  }

  const updateUser = (u) => setUser(u)

  const can = (perm) =>
    !perm || !!user && (user.roles.includes('Super Admin') || user.permissions.includes(perm))

  return <AuthCtx.Provider value={{ user, loading, login, logout, can, updateUser }}>{children}</AuthCtx.Provider>
}