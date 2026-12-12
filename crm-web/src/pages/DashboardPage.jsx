import { useThemeScale } from '../theme'
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Users, Gift, Coins, Star, ArrowUp, Trophy, Crown, Zap, Megaphone,
  ShoppingCart, MessageSquare, BarChart3, ArrowRight, Calendar, Send,
} from 'lucide-react'
import {
  ComposedChart, Bar, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend,
  ResponsiveContainer, PieChart, Pie, Cell,
} from 'recharts'
import api from '../api'
import Avatar from '../components/Avatar'
import { useAuth } from '../auth/AuthContext'

const k = (v) => (v >= 1000 ? `${Math.round(v / 1000)}K` : v)

function timeAgo(d) {
  const s = Math.floor((Date.now() - new Date(d).getTime()) / 1000)
  if (s < 60) return 'just now'
  if (s < 3600) return `${Math.floor(s / 60)} min ago`
  if (s < 86400) return `${Math.floor(s / 3600)} hr ago`
  return `${Math.floor(s / 86400)} day ago`
}

const Stat = ({ icon: Icon, value, label, growth, bg, color }) => (
  <div className={`rounded-xl p-5 shadow-sm border border-white relative overflow-hidden ${bg}`}>
    <Icon size={90} className={`absolute -right-3 -bottom-3 opacity-15 ${color}`} />
    <div className="flex items-center gap-4 relative">
      <Icon size={48} className={color} />
      <div>
        <div className="text-3xl font-extrabold text-slate-900">{value}</div>
        <div className="text-sm text-slate-700">{label}</div>
      </div>
    </div>
    <div className={`mt-4 text-sm flex items-center gap-1 relative ${growth >= 0 ? 'text-green-600' : 'text-red-600'}`}>
      <ArrowUp size={14} className={growth < 0 ? 'rotate-180' : ''} /> {Math.abs(growth)}% from last month
    </div>
  </div>
)

const Panel = ({ title, icon: Icon, iconCls = 'text-yellow-400', right, children }) => (
  <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
    <div className="bg-[#0a3b9c] text-white px-5 py-3 flex items-center justify-between">
      <div className="flex items-center gap-2 font-semibold text-lg">
        <Icon size={20} className={iconCls} /> {title}
      </div>
      {right}
    </div>
    {children}
  </div>
)

const actStyle = {
  sale: { icon: ShoppingCart, cls: 'text-green-600' },
  points: { icon: Star, cls: 'text-orange-500' },
  redeem: { icon: Gift, cls: 'text-purple-600' },
  message: { icon: MessageSquare, cls: 'text-blue-600' },
}

const rankCls = ['bg-yellow-400 text-white', 'bg-blue-100 text-blue-700', 'bg-orange-300 text-white']

export default function DashboardPage() {
  const { user } = useAuth()
  const [period, setPeriod] = useState('month')
  const [months, setMonths] = useState(6)
  const [d, setD] = useState(null)
  const [trend, setTrend] = useState([])
  const c = useThemeScale()
  const [err, setErr] = useState('')

useEffect(() => {
  setErr('')
  api.get('/dashboard', { params: { period } })
    .then((r) => setD(r.data))
    .catch((e) => setErr(`${e.response?.status ?? ''} ${e.response?.data?.message || e.message}`))
}, [period])

useEffect(() => {
  api.get('/dashboard/trend', { params: { months } })
    .then((r) => setTrend(r.data))
    .catch(() => setTrend([]))
}, [months])

if (err) {
  return (
    <div className="p-6">
      <div className="bg-red-50 border border-red-200 text-red-700 rounded-lg p-4">
        <b>Dashboard load wenne naha:</b> {err}
      </div>
    </div>
  )
}
if (!d) return <div className="p-6 text-slate-500">Loading...</div>

  const s = d.stats
  const rate = d.overview.loyalty_rate

  return (
    <div className="space-y-6">
      {/* welcome */}
      <div className="flex justify-between items-center">
        <div className="flex items-center gap-4">
          <div className="text-5xl">👋</div>
          <div>
            <h1 className="text-3xl font-extrabold text-slate-900">Welcome Back, {user.name}!</h1>
            <p className="text-slate-700">Here's your CRM overview for today</p>
          </div>
        </div>
        <div className="relative">
          <Calendar size={16} className="absolute left-3 top-3 text-blue-700 pointer-events-none" />
          <select value={period} onChange={(e) => setPeriod(e.target.value)}
            className="bg-white border rounded-lg pl-9 pr-4 py-2.5 font-medium shadow-sm">
            <option value="month">This Month</option>
            <option value="last_month">Last Month</option>
            <option value="year">This Year</option>
          </select>
        </div>
      </div>

      {/* stats */}
      <div className="grid grid-cols-4 gap-5">
        <Stat icon={Users} bg="bg-gradient-to-br from-sky-50 to-blue-100" color="text-blue-500"
          value={s.total_customers.toLocaleString()} label="Total Customers" growth={s.customers_growth} />
        <Stat icon={Gift} bg="bg-gradient-to-br from-emerald-50 to-green-100" color="text-green-600"
          value={s.loyalty_members.toLocaleString()} label="Loyalty Members" growth={s.loyalty_growth} />
        <Stat icon={Coins} bg="bg-gradient-to-br from-orange-50 to-amber-100" color="text-orange-500"
          value={Math.round(s.total_sales).toLocaleString()} label="Total Sales (Rs.)" growth={s.sales_growth} />
        <Stat icon={Star} bg="bg-gradient-to-br from-purple-50 to-violet-100" color="text-purple-600"
          value={s.total_points.toLocaleString()} label="Total Points" growth={s.points_growth} />
      </div>

      {/* trend + overview */}
      <div className="grid grid-cols-5 gap-6">
        <div className="col-span-3">
          <Panel title="Sales & Loyalty Trend" icon={BarChart3} iconCls="text-white"
            right={
              <select value={months} onChange={(e) => setMonths(Number(e.target.value))}
                className="bg-white text-slate-800 text-sm rounded-md px-3 py-1.5 font-medium">
                <option value={6}>Last 6 Months</option>
                <option value={12}>Last 12 Months</option>
              </select>
            }>
            <div className="p-4" style={{ height: 320 }}>
              <ResponsiveContainer>
                <ComposedChart data={trend} margin={{ top: 20, right: 10, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="month" />
                  <YAxis yAxisId="l" tickFormatter={k} />
                  <YAxis yAxisId="r" orientation="right" tickFormatter={k} stroke="#10b981" />
                  <Tooltip formatter={(v, n) => [Number(v).toLocaleString(), n]} />
                  <Legend verticalAlign="top" />
                  <Bar yAxisId="l" dataKey="sales" name="Sales Amount (Rs.)" fill="#0a64f0" radius={[4, 4, 0, 0]} barSize={42} />
                  <Line yAxisId="r" type="monotone" dataKey="points" name="Loyalty Points" stroke="#10b981" strokeWidth={2}
                    dot={{ r: 4, fill: '#fff', stroke: '#10b981', strokeWidth: 2 }} />
                </ComposedChart>
              </ResponsiveContainer>
            </div>
          </Panel>
        </div>

        <div className="col-span-2">
          <Panel title="Loyalty Overview" icon={Trophy}
            right={<Link to="/loyalty" className="text-sm flex items-center gap-1">View Details <ArrowRight size={14} /></Link>}>
            <div className="p-5 flex items-center gap-4" style={{ minHeight: 320 }}>
              <div className="relative w-48 h-48 shrink-0">
                <ResponsiveContainer>
                  <PieChart>
                    <Pie data={[{ v: rate }, { v: 100 - rate }]} dataKey="v" innerRadius={62} outerRadius={84}
                      startAngle={90} endAngle={-270} stroke="none">
                      <Cell fill="#10b981" />
                      <Cell fill="#e5e7eb" />
                    </Pie>
                  </PieChart>
                </ResponsiveContainer>
                <div className="absolute inset-0 grid place-items-center text-center">
                  <div>
                    <div className="text-3xl font-extrabold">{rate}%</div>
                    <div className="text-xs text-slate-600 leading-tight">Loyalty<br />Members</div>
                  </div>
                </div>
              </div>

              <div className="flex-1 divide-y">
                {d.overview.groups.length === 0 && <p className="text-slate-400 text-sm">Groups nehe</p>}
                {d.overview.groups.map((g) => (
                  <div key={g.id} className="py-3 flex items-center gap-3">
                    <Star size={24} fill={g.color} stroke={g.color} />
                    <div className="flex-1">
                      <div className="text-sm text-slate-700 font-medium">{g.name} Members</div>
                      <div className="text-xl font-bold">{g.count.toLocaleString()}</div>
                    </div>
                    <div className="text-sm text-slate-500">({g.percent}%)</div>
                  </div>
                ))}
              </div>
            </div>
          </Panel>
        </div>
      </div>

      {/* bottom row */}
      <div className="grid grid-cols-3 gap-6 items-start">
        <Panel title="Top Loyal Customers" icon={Crown}
          right={<Link to="/loyalty" className="text-sm flex items-center gap-1">View All <ArrowRight size={14} /></Link>}>
          <div className="p-3 space-y-2">
            {d.top_customers.length === 0 && <p className="text-slate-400 text-sm p-3">Customers nehe</p>}
            {d.top_customers.map((c, i) => (
              <div key={c.id} className="flex items-center gap-3 p-2">
                <span className={`w-8 h-8 rounded-full grid place-items-center font-bold text-sm ${rankCls[i]}`}>{i + 1}</span>
                <Avatar name={c.name} size={44} />
                <div className="flex-1 min-w-0">
                  <div className="font-bold truncate">{c.name}</div>
                  <div className="text-sm text-slate-600">{c.phone}</div>
                </div>
                <div className="bg-yellow-100 rounded-lg px-4 py-1.5 text-center">
                  <div className="font-extrabold">{c.points.toLocaleString()}</div>
                  <div className="text-xs text-slate-700 -mt-0.5">Points</div>
                </div>
              </div>
            ))}
          </div>
        </Panel>

        <Panel title="Recent Activities" icon={Zap}
          right={<Link to="/loyalty" className="text-sm flex items-center gap-1">View All <ArrowRight size={14} /></Link>}>
          <div className="px-4 py-2 divide-y">
            {d.activity.length === 0 && <p className="text-slate-400 text-sm py-4">Activity nehe</p>}
            {d.activity.map((a, i) => {
              const { icon: I, cls } = actStyle[a.kind]
              return (
                <div key={i} className="flex gap-3 py-3">
                  <I size={22} className={`${cls} shrink-0 mt-0.5`} />
                  <div className="text-sm">
                    <div className="font-bold text-slate-900">{a.title}</div>
                    <div className="text-slate-600">{a.sub} • {timeAgo(a.at)}</div>
                  </div>
                </div>
              )
            })}
          </div>
        </Panel>

        <Panel title="Loyalty Message" icon={Send} iconCls="text-white">
          <div className="p-4 space-y-4">
            <div className="bg-blue-50 rounded-xl p-4 flex items-center gap-4">
              <Megaphone size={56} className="text-blue-600 shrink-0" />
              <p className="text-sm text-slate-800">
                Send special offers, birthday wishes and loyalty messages to your customers.
              </p>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <Link to="/loyalty"
                className="bg-blue-600 hover:bg-blue-700 text-white rounded-lg py-3 font-semibold flex items-center justify-center gap-2">
                <MessageSquare size={18} /> Send SMS
              </Link>
              <Link to="/loyalty"
                className="bg-green-500 hover:bg-green-600 text-white rounded-lg py-3 font-semibold flex items-center justify-center gap-2">
                <MessageSquare size={18} /> Send WhatsApp
              </Link>
            </div>
          </div>
        </Panel>
      </div>
    </div>
  )
}