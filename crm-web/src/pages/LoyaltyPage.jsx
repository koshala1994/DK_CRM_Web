import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Users, Star, Gift, Percent, Eye, Pencil, Trash2, Plus, Trophy,
  ChevronLeft, ChevronRight, ArrowUp, Coins, Clock, BarChart3, MessageSquare, PlusCircle,
} from 'lucide-react'
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import api from '../api'
import Avatar from '../components/Avatar'
import LoyaltyMessageCard from '../components/LoyaltyMessageCard'
import { Can } from '../auth/Guards'

const Stat = ({ icon: Icon, value, label, growth, bg, color }) => (
  <div className={`rounded-xl p-5 shadow-sm border border-white ${bg}`}>
    <div className="flex items-center gap-4">
      <Icon size={44} className={color} />
      <div>
        <div className="text-3xl font-extrabold text-slate-900">{value}</div>
        <div className="text-sm text-slate-700">{label}</div>
      </div>
    </div>
    <div className={`mt-3 text-sm flex items-center gap-1 ${growth >= 0 ? 'text-green-600' : 'text-red-600'}`}>
      <ArrowUp size={14} className={growth < 0 ? 'rotate-180' : ''} /> {Math.abs(growth)}% from last month
    </div>
  </div>
)

const Card = ({ title, icon: Icon, children, right, dark = true }) => (
  <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
    <div className={`px-5 py-3 flex items-center justify-between ${dark ? 'bg-[#0a2a6e] text-white' : ''}`}>
      <div className="flex items-center gap-2 font-semibold text-lg">
        {Icon && <Icon size={20} className={dark ? 'text-yellow-400' : 'text-blue-600'} />} {title}
      </div>
      {right}
    </div>
    {children}
  </div>
)

const fmt = (d) =>
  new Date(d).toLocaleString('en-GB', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })

const actIcon = {
  earn: { icon: Gift, cls: 'bg-green-100 text-green-600' },
  redeem: { icon: Gift, cls: 'bg-purple-100 text-purple-600' },
  message: { icon: MessageSquare, cls: 'bg-blue-100 text-blue-600' },
}

export default function LoyaltyPage() {
  const [sum, setSum] = useState(null)
  const [rows, setRows] = useState({ data: [], total: 0, last_page: 1, from: 0, to: 0 })
  const [groups, setGroups] = useState([])
  const [group, setGroup] = useState('')
  const [page, setPage] = useState(1)
  const [chart, setChart] = useState([])
  const [months, setMonths] = useState(6)
  const [options, setOptions] = useState([])
  const [activity, setActivity] = useState([])

  const [pm, setPm] = useState({ customer_id: '', action: 'add', points: '', reason: '' })
  const [pmMsg, setPmMsg] = useState(null)

  const loadTable = () =>
    api.get('/loyalty/customers', { params: { page, group: group || undefined } }).then((r) => setRows(r.data))

  const loadSide = () => {
    api.get('/loyalty/summary').then((r) => setSum(r.data))
    api.get('/loyalty/activity').then((r) => setActivity(r.data))
    api.get('/loyalty/chart', { params: { months } }).then((r) => setChart(r.data))
  }

  useEffect(() => {
    api.get('/loyalty/groups').then((r) => setGroups(r.data))
    api.get('/loyalty/customer-options').then((r) => {
      setOptions(r.data)
      setPm((p) => ({ ...p, customer_id: r.data[0]?.id ?? '' }))
    })
  }, [])

  useEffect(() => { loadTable() }, [page, group])
  useEffect(() => { loadSide() }, [months])

  const submitPoints = async (e) => {
    e.preventDefault()
    setPmMsg(null)
    try {
      await api.post(pm.action === 'add' ? '/loyalty/points/add' : '/loyalty/points/redeem', {
        customer_id: pm.customer_id, points: pm.points, reason: pm.reason,
      })
      setPm({ ...pm, points: '', reason: '' })
      setPmMsg({ ok: true, text: pm.action === 'add' ? 'Points added ✔' : 'Points redeemed ✔' })
      loadTable(); loadSide()
    } catch (err) {
      setPmMsg({ ok: false, text: err.response?.data?.message || 'Error' })
    }
  }

  const pages = Array.from({ length: rows.last_page }, (_, i) => i + 1).slice(0, 5)

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div className="flex items-center gap-3">
          <Gift size={44} className="text-blue-600" />
          <div>
            <h1 className="text-3xl font-extrabold text-slate-900">Loyalty Customer Management</h1>
            <p className="text-slate-700 text-sm">Reward your loyal customers with points & special offers</p>
          </div>
        </div>
        <Can perm="customers.create">
          <Link to="/customers/new"
            className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2.5 rounded-lg font-semibold inline-flex items-center gap-2">
            <Plus size={18} /> Add Customer
          </Link>
        </Can>
      </div>

      <div className="grid grid-cols-4 gap-5">
        <Stat icon={Users} bg="bg-gradient-to-br from-sky-50 to-blue-100" color="text-blue-500"
          value={sum?.loyalty_customers?.toLocaleString() ?? '-'} label="Loyalty Customers" growth={sum?.customers_growth ?? 0} />
        <Stat icon={Star} bg="bg-gradient-to-br from-emerald-50 to-green-100" color="text-green-600"
          value={sum?.total_points?.toLocaleString() ?? '-'} label="Total Points" growth={sum?.points_growth ?? 0} />
        <Stat icon={Gift} bg="bg-gradient-to-br from-orange-50 to-amber-100" color="text-orange-500"
          value={sum?.points_redeemed?.toLocaleString() ?? '-'} label="Points Redeemed" growth={sum?.redeemed_growth ?? 0} />
        <Stat icon={Percent} bg="bg-gradient-to-br from-purple-50 to-violet-100" color="text-purple-600"
          value={`${sum?.reward_rate ?? 0}%`} label="Avg. Reward Rate" growth={sum?.rate_growth ?? 0} />
      </div>

      <div className="grid grid-cols-3 gap-6 items-start">
        <div className="col-span-2 space-y-6">
          <Card title="Loyalty Customers" icon={Trophy}
            right={
              <select value={group} onChange={(e) => { setGroup(e.target.value); setPage(1) }}
                className="bg-white text-slate-800 text-sm rounded-md px-3 py-1.5 font-medium">
                <option value="">All Groups</option>
                {groups.map((g) => <option key={g.id} value={g.id}>{g.name}</option>)}
              </select>
            }>
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-slate-800 border-b font-bold">
                  <th className="p-3 w-10">#</th><th>Customer Name</th><th>Phone</th>
                  <th>Total Spent</th><th>Points</th><th>Status</th><th className="text-center">Actions</th>
                </tr>
              </thead>
              <tbody>
                {rows.data.map((c, i) => (
                  <tr key={c.id} className="border-b last:border-0">
                    <td className="p-3">
                      <span className="w-7 h-7 rounded-full bg-slate-100 grid place-items-center text-xs">{rows.from + i}</span>
                    </td>
                    <td>
                      <div className="flex items-center gap-3 font-semibold">
                        <Avatar name={c.name} /> {c.name}
                      </div>
                    </td>
                    <td>{c.phone}</td>
                    <td>Rs. {Number(c.total_spent).toLocaleString()}</td>
                    <td>
                      <span className="bg-blue-100 text-blue-700 font-bold px-4 py-1 rounded-full">{c.points.toLocaleString()}</span>
                    </td>
                    <td>
                      <span className={`px-3 py-1 rounded-full text-xs font-medium capitalize
                        ${c.status === 'active' ? 'bg-green-100 text-green-700' : 'bg-slate-200 text-slate-600'}`}>{c.status}</span>
                    </td>
                    <td>
                      <div className="flex gap-1.5 justify-center">
                        <button className="p-1.5 border border-blue-300 rounded text-blue-600"><Eye size={15} /></button>
                        <Can perm="customers.edit">
                          <Link to={`/customers/${c.id}/edit`} className="p-1.5 bg-blue-600 text-white rounded"><Pencil size={15} /></Link>
                        </Can>
                        <Can perm="customers.delete"><button className="p-1.5 bg-red-600 text-white rounded"><Trash2 size={15} /></button></Can>
                      </div>
                    </td>
                  </tr>
                ))}
                {rows.data.length === 0 && (
                  <tr><td colSpan={7} className="p-8 text-center text-slate-400">Customers nehe</td></tr>
                )}
              </tbody>
            </table>
            <div className="flex justify-between items-center px-4 py-3 text-sm text-slate-700 border-t">
              <span>Showing {rows.from ?? 0} to {rows.to ?? 0} of {rows.total} customers</span>
              <div className="flex gap-1">
                <button disabled={page === 1} onClick={() => setPage(page - 1)} className="w-8 h-8 border rounded grid place-items-center disabled:opacity-40"><ChevronLeft size={16} /></button>
                {pages.map((p) => (
                  <button key={p} onClick={() => setPage(p)}
                    className={`w-8 h-8 rounded border ${p === page ? 'bg-blue-600 text-white border-blue-600' : ''}`}>{p}</button>
                ))}
                <button disabled={page >= rows.last_page} onClick={() => setPage(page + 1)} className="w-8 h-8 border rounded grid place-items-center disabled:opacity-40"><ChevronRight size={16} /></button>
              </div>
            </div>
          </Card>

          <div className="grid grid-cols-5 gap-6">
            <div className="col-span-3 bg-white rounded-xl shadow-sm border border-slate-100 p-5">
              <div className="flex justify-between items-center mb-3">
                <div className="flex items-center gap-2 font-bold text-lg"><BarChart3 className="text-blue-600" size={22} /> Loyalty Points Overview</div>
                <select value={months} onChange={(e) => setMonths(Number(e.target.value))} className="border rounded-md px-3 py-1.5 text-sm">
                  <option value={6}>Last 6 Months</option>
                  <option value={12}>Last 12 Months</option>
                </select>
              </div>
              <div style={{ height: 240 }}>
                <ResponsiveContainer>
                  <AreaChart data={chart} margin={{ top: 20, right: 20, left: 0, bottom: 0 }}>
                    <defs>
                      <linearGradient id="pts" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#2563eb" stopOpacity={0.35} />
                        <stop offset="100%" stopColor="#2563eb" stopOpacity={0.02} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} />
                    <XAxis dataKey="month" />
                    <YAxis tickFormatter={(v) => (v >= 1000 ? `${v / 1000}K` : v)} />
                    <Tooltip formatter={(v) => [v.toLocaleString(), 'Points']} />
                    <Area type="monotone" dataKey="points" stroke="#2563eb" strokeWidth={2}
                      fill="url(#pts)" dot={{ r: 4, fill: '#fff', stroke: '#2563eb', strokeWidth: 2 }} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            <Can perm="loyalty.points.add">
              <form onSubmit={submitPoints} className="col-span-2 bg-white rounded-xl shadow-sm border border-slate-100 p-5 space-y-3">
                <div className="flex items-center gap-2 font-bold text-lg"><Coins className="text-orange-500" size={22} /> Point Management</div>

                <label className="block text-sm">Customer :
                  <select required value={pm.customer_id} onChange={(e) => setPm({ ...pm, customer_id: e.target.value })}
                    className="border rounded-lg px-3 py-2 w-full mt-1">
                    {options.map((o) => <option key={o.id} value={o.id}>{o.name}</option>)}
                  </select>
                </label>
                <label className="block text-sm">Action :
                  <select value={pm.action} onChange={(e) => setPm({ ...pm, action: e.target.value })}
                    className="border rounded-lg px-3 py-2 w-full mt-1">
                    <option value="add">Add Points</option>
                    <option value="redeem">Redeem Points</option>
                  </select>
                </label>
                <label className="block text-sm">Points :
                  <input required type="number" min="1" value={pm.points}
                    onChange={(e) => setPm({ ...pm, points: e.target.value })}
                    className="border rounded-lg px-3 py-2 w-full mt-1" placeholder="100" />
                </label>
                <label className="block text-sm">Reason :
                  <input value={pm.reason} onChange={(e) => setPm({ ...pm, reason: e.target.value })}
                    className="border rounded-lg px-3 py-2 w-full mt-1" placeholder="Purchase Bonus" />
                </label>

                {pmMsg && <p className={`text-sm ${pmMsg.ok ? 'text-green-600' : 'text-red-600'}`}>{pmMsg.text}</p>}

                <button className="bg-blue-600 hover:bg-blue-700 text-white w-full py-2.5 rounded-lg font-semibold flex items-center justify-center gap-2">
                  <PlusCircle size={18} /> {pm.action === 'add' ? 'Add Points' : 'Redeem Points'}
                </button>
              </form>
            </Can>
          </div>
        </div>

        <div className="space-y-6">
          <Can perm="loyalty.message.send">
            <LoyaltyMessageCard groups={groups} onSent={loadSide} />
          </Can>

          <Card title="Recent Activity" icon={Clock} dark={false}
            right={<span className="text-blue-600 text-sm font-medium cursor-pointer">View All →</span>}>
            <div className="p-4 space-y-4">
              {activity.length === 0 && <p className="text-slate-400 text-sm">Activity nehe</p>}
              {activity.map((a, i) => {
                const { icon: I, cls } = actIcon[a.kind] || actIcon.earn
                return (
                  <div key={i} className="flex gap-3">
                    <div className={`w-10 h-10 rounded-full grid place-items-center shrink-0 ${cls}`}><I size={18} /></div>
                    <div className="text-sm">
                      <div className="font-semibold text-slate-900">{a.text}</div>
                      <div className="text-slate-500 text-xs">({fmt(a.at)})</div>
                    </div>
                  </div>
                )
              })}
            </div>
          </Card>
        </div>
      </div>
    </div>
  )
}