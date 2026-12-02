import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'


export default function LoginPage() {
  const { login } = useAuth()
  const nav = useNavigate()
  const [f, setF] = useState({ email: '', password: '' })
  const [err, setErr] = useState('')

  const submit = async (e) => {
    e.preventDefault()
    try { await login(f.email, f.password); nav('/') }
    catch { setErr('Email / password waradi') }
  }

  return (
    <div className="min-h-screen grid place-items-center bg-[#0a2a6e]">
      <form onSubmit={submit} className="bg-white p-8 rounded-2xl w-96 space-y-4">
        <h1 className="text-2xl font-bold">DK Solution CRM</h1>
        <input className="border rounded-lg px-3 py-2 w-full" placeholder="Email"
          onChange={(e) => setF({ ...f, email: e.target.value })} />
        <input type="password" className="border rounded-lg px-3 py-2 w-full" placeholder="Password"
          onChange={(e) => setF({ ...f, password: e.target.value })} />
        {err && <p className="text-red-600 text-sm">{err}</p>}
        <button className="bg-blue-600 text-white w-full py-2.5 rounded-lg">Login</button>
      </form>
    </div>
  )
}