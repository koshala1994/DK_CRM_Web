import { Outlet } from 'react-router-dom'
import { Search, Bell } from 'lucide-react'
import Sidebar from './Sidebar'
import { useAuth } from '../auth/AuthContext'

export default function Layout() {
  const { user, logout } = useAuth()
  return (
    <div className="flex bg-slate-50 min-h-screen">
      <Sidebar />
      <div className="flex-1">
        <header className="h-16 bg-white border-b flex items-center px-6 gap-4">
          <div className="flex-1 max-w-xl relative">
            <Search size={16} className="absolute left-3 top-3 text-slate-400" />
            <input className="w-full bg-blue-50 rounded-full pl-9 pr-4 py-2 text-sm outline-none"
              placeholder="Search customers, phone, or loyalty ID..." />
          </div>
          <Bell size={20} className="text-slate-600" />
          <div className="text-right text-sm">
            <div className="font-semibold">{user.name}</div>
            <button onClick={logout} className="text-xs text-blue-600">Logout ({user.roles[0]})</button>
          </div>
        </header>
        <main className="p-6"><Outlet /></main>
      </div>
    </div>
  )
}