import { useEffect, useState } from 'react'
import { Users, Star, Gift, Wallet } from 'lucide-react'
import api from '../api'

const Stat = ({ icon: Icon, value, label, bg }) => (
  <div className={`rounded-xl p-5 shadow-sm ${bg}`}>
    <div className="flex items-center gap-4">
      <Icon size={36} />
      <div>
        <div className="text-3xl font-extrabold">{value}</div>
        <div className="text-sm text-slate-600">{label}</div>
      </div>
    </div>
  </div>
)

export default function DashboardPage() {
  const [d, setD] = useState(null)
  useEffect(() => { api.get('/dashboard').then((r) => setD(r.data)) }, [])

  if (!d) return <div>Loading...</div>

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Dashboard</h1>

      <div className="grid grid-cols-4 gap-4">
        <Stat icon={Users}  bg="bg-blue-50"   value={d.customers} label="Total Customers" />
        <Stat icon={Star}   bg="bg-green-50"  value={d.total_points.toLocaleString()} label="Total Points" />
        <Stat icon={Gift}   bg="bg-orange-50" value={d.redeemed.toLocaleString()} label="Points Redeemed" />
        <Stat icon={Wallet} bg="bg-purple-50" value={`Rs. ${d.total_spent.toLocaleString()}`} label="Total Sales" />
      </div>

      <div className="grid grid-cols-2 gap-6">
        <div className="bg-white rounded-xl shadow p-5">
          <h3 className="font-bold mb-3">Top Customers</h3>
          {d.top_customers.length === 0 && <p className="text-slate-400 text-sm">Data nehe</p>}
          {d.top_customers.map((c) => (
            <div key={c.id} className="flex justify-between py-2 border-b text-sm">
              <span>{c.name} <span className="text-slate-400">({c.phone})</span></span>
              <b className="text-blue-600">{c.points} pts</b>
            </div>
          ))}
        </div>

        <div className="bg-white rounded-xl shadow p-5">
          <h3 className="font-bold mb-3">Recent Activity</h3>
          {d.recent.length === 0 && <p className="text-slate-400 text-sm">Data nehe</p>}
          {d.recent.map((t) => (
            <div key={t.id} className="py-2 border-b text-sm">
              <b>{t.points}</b> points {t.type} - {t.customer?.name}
              <div className="text-xs text-slate-400">{new Date(t.created_at).toLocaleString()}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}