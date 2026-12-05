import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'

export default function LoginPage() {
  const { login } = useAuth()
  const nav = useNavigate()
  const [f, setF] = useState({ email: '', password: '' })
  const [err, setErr] = useState('')
  const [busy, setBusy] = useState(false)

  const submit = async (e) => {
    e.preventDefault()
    setErr(''); setBusy(true)
    try {
      await login(f.email, f.password)
      nav('/', { replace: true })
    } catch (er) {
      setErr(er.response?.data?.errors?.email?.[0] || er.response?.data?.message || 'Email / password waradi')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="min-h-screen grid place-items-center bg-[#0a2a6e]">
      <form onSubmit={submit} className="bg-white p-8 rounded-2xl w-96 space-y-4 shadow-xl">
        <h1 className="text-2xl font-bold">DK Solution CRM</h1>
        <input className="border rounded-lg px-3 py-2 w-full" placeholder="Email" type="email" required
          value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} />
        <input type="password" className="border rounded-lg px-3 py-2 w-full" placeholder="Password" required
          value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} />
        {err && <p className="text-red-600 text-sm">{err}</p>}
        <button disabled={busy} className="bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white w-full py-2.5 rounded-lg font-semibold">
          {busy ? 'Logging in...' : 'Login'}
        </button>
      </form>
    </div>
  )
}