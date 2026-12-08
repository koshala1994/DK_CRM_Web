import { useEffect, useState } from 'react'
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from 'recharts'
import { ShoppingCart, Gift, ArrowDownCircle, Receipt } from 'lucide-react'
import api from '../api'

const COLORS = ['#6366f1', '#10b981', '#f59e0b', '#ef4444', '#0ea5e9', '#a855f7']
const iso = (d) => new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10)
const rs = (n) => 'Rs. ' + Number(n).toLocaleString('en-LK', { maximumFractionDigits: 0 })
const num = (n) => Number(n).toLocaleString()

function presets() {
  const today = new Date()
  const d = (n) => { const x = new Date(); x.setDate(x.getDate() - n); return x }
  return [
    ['Today', iso(today), iso(today)],
    ['7 days', iso(d(6)), iso(today)],
    ['30 days', iso(d(29)), iso(today)],
    ['This month', iso(new Date(today.getFullYear(), today.getMonth(), 1)), iso(today)],
  ]
}

function Donut({ title, icon: Icon, rows, valueKey, format }) {
  const data = rows.map((r, i) => ({ name: r.name, value: r[valueKey], color: COLORS[i % COLORS.length] }))
  const total = data.reduce((s, d) => s + d.value, 0)
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
      <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-slate-700"><Icon size={16} className="text-indigo-500" /> {title}</div>
      {total === 0 ? (
        <div className="flex h-[200px] items-center justify-center text-sm text-slate-400">Data nehe</div>
      ) : (
        <div className="relative h-[200px]">
          <ResponsiveContainer>
            <PieChart>
              <Pie data={data} dataKey="value" nameKey="name" innerRadius={58} outerRadius={88} paddingAngle={2} stroke="none">
                {data.map((d, i) => <Cell key={i} fill={d.color} />)}
              </Pie>
              <Tooltip formatter={(v, n) => [format(v), n]} />
            </PieChart>
          </ResponsiveContainer>
          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
            <div className="text-xs text-slate-400">Total</div>
            <div className="text-sm font-bold text-slate-800">{format(total)}</div>
          </div>
        </div>
      )}
      <ul className="mt-2 space-y-1">
        {data.map((d) => (
          <li key={d.name} className="flex items-center gap-2 text-xs text-slate-600">
            <span className="h-2.5 w-2.5 rounded-full" style={{ background: d.color }} />
            <span className="flex-1">{d.name}</span>
            <span className="font-medium text-slate-800">{format(d.value)}</span>
            <span className="w-10 text-right text-slate-400">{total ? Math.round((d.value / total) * 100) : 0}%</span>
          </li>
        ))}
      </ul>
    </div>
  )
}

export default function SalesPage() {
  const P = presets()
  const [range, setRange] = useState({ from: P[3][1], to: P[3][2], label: 'This month' })
  const [locFilter, setLocFilter] = useState('')
  const [data, setData] = useState(null)
  const [err, setErr] = useState(false)

  useEffect(() => {
    setErr(false)
    api.get('/sales/overview', { params: { from: range.from, to: range.to, location_id: locFilter || undefined } })
      .then(({ data }) => setData(data)).catch(() => setErr(true))
  }, [range, locFilter])

  if (err) return <div className="p-6 text-sm text-red-500">Sales data load wuna na.</div>
  if (!data) return <div className="animate-pulse p-6 text-sm text-slate-400">Load wenawa...</div>

  const { locations, recent, totals } = data
  const cards = [
    ['Total Sales', rs(totals.sales_total), ShoppingCart],
    ['Invoices', num(totals.sales_count), Receipt],
    ['Points Earned', num(totals.earned), Gift],
    ['Points Redeemed', num(totals.redeemed), ArrowDownCircle],
  ]

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-xl font-semibold text-slate-800">Sales</h1>
        <div className="flex flex-wrap items-center gap-2">
          {P.map(([label, from, to]) => (
            <button key={label} onClick={() => setRange({ from, to, label })}
              className={`rounded-full px-3 py-1 text-xs font-medium ${range.label === label ? 'bg-indigo-600 text-white' : 'bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-50'}`}>{label}</button>
          ))}
          <input type="date" value={range.from} onChange={(e) => setRange({ ...range, from: e.target.value, label: 'Custom' })} className="rounded-lg border border-slate-300 px-2 py-1 text-xs" />
          <span className="text-xs text-slate-400">to</span>
          <input type="date" value={range.to} onChange={(e) => setRange({ ...range, to: e.target.value, label: 'Custom' })} className="rounded-lg border border-slate-300 px-2 py-1 text-xs" />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {cards.map(([label, value, Icon]) => (
          <div key={label} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
            <div className="flex items-center gap-2 text-xs text-slate-500"><Icon size={14} /> {label}</div>
            <div className="mt-1 text-xl font-bold text-slate-800">{value}</div>
          </div>
        ))}
      </div>

      {/* location wenama circle charts */}
      <div className="grid gap-4 md:grid-cols-3">
        <Donut title="Sales by location" icon={ShoppingCart} rows={locations} valueKey="sales_total" format={rs} />
        <Donut title="Points earned" icon={Gift} rows={locations} valueKey="earned" format={num} />
        <Donut title="Points redeemed" icon={ArrowDownCircle} rows={locations} valueKey="redeemed" format={num} />
      </div>

      {/* location summary */}
      <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 text-left text-xs text-slate-500">
            <tr><th className="p-3">Location</th><th className="p-3">Address</th><th className="p-3 text-right">Invoices</th><th className="p-3 text-right">Sales</th><th className="p-3 text-right">Earned</th><th className="p-3 text-right">Redeemed</th></tr>
          </thead>
          <tbody>
            {locations.map((l, i) => (
              <tr key={l.id ?? 'x'} className="border-t border-slate-100">
                <td className="p-3 font-medium text-slate-800"><span className="mr-2 inline-block h-2.5 w-2.5 rounded-full" style={{ background: COLORS[i % COLORS.length] }} />{l.name}</td>
                <td className="p-3 text-slate-500">{l.address}</td>
                <td className="p-3 text-right">{num(l.sales_count)}</td>
                <td className="p-3 text-right">{rs(l.sales_total)}</td>
                <td className="p-3 text-right text-emerald-600">{num(l.earned)}</td>
                <td className="p-3 text-right text-amber-600">{num(l.redeemed)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* recent sales + location filter */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="mb-3 flex flex-wrap items-center gap-2">
          <div className="mr-2 text-sm font-semibold text-slate-700">Recent sales</div>
          {[{ id: '', name: 'All' }, ...locations.filter((l) => l.id)].map((l) => (
            <button key={l.id} onClick={() => setLocFilter(l.id)}
              className={`rounded-full px-3 py-1 text-xs font-medium ${String(locFilter) === String(l.id) ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}>{l.name}</button>
          ))}
        </div>
        <table className="w-full text-sm">
          <thead className="text-left text-xs text-slate-500"><tr><th className="py-2">#</th><th>Location</th><th>Date</th><th className="text-right">Amount</th></tr></thead>
          <tbody>
            {recent.length === 0 && <tr><td colSpan={4} className="py-6 text-center text-slate-400">Sales nehe</td></tr>}
            {recent.map((s) => (
              <tr key={s.id} className="border-t border-slate-100">
                <td className="py-2">#{s.id}</td><td>{s.location || '-'}</td>
                <td>{new Date(s.created_at).toLocaleString()}</td><td className="text-right font-medium">{rs(s.total)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}