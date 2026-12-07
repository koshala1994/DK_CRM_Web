import { useEffect, useRef, useState } from 'react'
import { Outlet } from 'react-router-dom'
import { Search, Bell, Menu, ChevronDown, LogOut, Camera } from 'lucide-react'
import Sidebar from './Sidebar'
import Avatar from './Avatar'
import api from '../api'
import { useAuth } from '../auth/AuthContext'
import SupportChat from './SupportChat'

export default function Layout() {
  const { user, logout, updateUser } = useAuth()
  const [open, setOpen] = useState(false)
  const [showSidebar, setShowSidebar] = useState(true)
  const [uploading, setUploading] = useState(false)
  const menuRef = useRef(null)
  const fileRef = useRef(null)

  // dropdown eka eliyen click karama close wenna
  useEffect(() => {
    const h = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) setOpen(false)
    }
    document.addEventListener('mousedown', h)
    return () => document.removeEventListener('mousedown', h)
  }, [])

  const onPick = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return

    const fd = new FormData()
    fd.append('avatar', file)

    setUploading(true)
    try {
      const { data } = await api.post('/me/avatar', fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })
      updateUser(data)
      setOpen(false)
    } catch (err) {
      alert(err.response?.data?.message || 'Photo upload fail una')
    } finally {
      setUploading(false)
      e.target.value = ''
    }
  }

  return (
    <div className="flex bg-slate-50 min-h-screen">
      {showSidebar && <Sidebar />}

      <div className="flex-1 min-w-0">
        <header className="h-16 bg-white border-b flex items-center gap-4 px-6">
          <button onClick={() => setShowSidebar(!showSidebar)} className="text-slate-700">
            <Menu size={24} />
          </button>

          {/* search */}
          <div className="relative w-full max-w-xl">
            <Search size={16} className="absolute left-3.5 top-3 text-slate-400" />
            <input
              className="w-full bg-blue-50 rounded-full pl-10 pr-4 py-2 text-sm outline-none"
              placeholder="Search customers, phone, or loyalty ID..."
            />
          </div>

          {/* RIGHT SIDE */}
          <div className="ml-auto flex items-center gap-6">
            <button className="relative text-slate-700">
              <Bell size={22} />
              <span className="absolute -top-1.5 -right-1.5 bg-red-500 text-white text-[10px] w-4 h-4 rounded-full grid place-items-center">
                3
              </span>
            </button>

            <div className="relative" ref={menuRef}>
              <button onClick={() => setOpen(!open)} className="flex items-center gap-3">
                <Avatar name={user.name} src={user.avatar_url} size={44} />
                <div className="text-left leading-tight">
                  <div className="font-bold text-slate-900">{user.name}</div>
                  <div className="text-xs text-slate-600">{user.roles?.[0] ?? 'User'}</div>
                </div>
                <ChevronDown
                  size={16}
                  className={`text-slate-600 transition ${open ? 'rotate-180' : ''}`}
                />
              </button>

              {open && (
                <div className="absolute right-0 mt-2 w-60 bg-white rounded-xl shadow-lg border z-50 overflow-hidden">
                  <div className="px-4 py-3 border-b">
                    <div className="font-semibold text-sm">{user.name}</div>
                    <div className="text-xs text-slate-500 truncate">{user.email}</div>
                  </div>

                  <input
                    ref={fileRef}
                    type="file"
                    accept="image/*"
                    onChange={onPick}
                    className="hidden"
                  />
                  <button
                    onClick={() => fileRef.current.click()}
                    disabled={uploading}
                    className="w-full flex items-center gap-2 px-4 py-2.5 text-sm hover:bg-slate-50 disabled:opacity-50"
                  >
                    <Camera size={16} /> {uploading ? 'Uploading...' : 'Change photo'}
                  </button>

                  <button
                    onClick={logout}
                    className="w-full flex items-center gap-2 px-4 py-2.5 text-sm text-red-600 hover:bg-red-50"
                  >
                    <LogOut size={16} /> Logout
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        <main className="p-6">
          <Outlet />
        </main>
      </div>
      <SupportChat />
    </div>
  )
}