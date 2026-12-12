import { useEffect, useState } from 'react'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts'
import { ShoppingCart, Gift, Users, Download } from 'lucide-react'
import api from '../api'
import { useThemeScale } from '../theme'

// ---------- helpers ----------
const iso = (d) => new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10)
const rs = (n) => 'Rs. ' + Number(n || 0).toLocaleString('en-LK', { maximumFractionDigits: 0 })
const num = (n) => Number(n || 0).toLocaleString()

function presets() {
  const today = new Date()
  const back = (n) => { const x = new Date(); x.setDate(x.getDate() - n); return iso(x) }
  return [
    ['Today', iso(today), iso(today)],
    ['7 days', back(6), iso(today)],
    ['30 days', back(29), iso(today)],
    ['This month', iso(new Date(today.getFullYear(), today.getMonth(), 1)), iso(today)],
    ['This year', iso(new Date(today.getFullYear(), 0, 1)), iso(today)],
  ]
}

// dawas 62k wada adu nam dawas walin, wadi nam masa walin
function bucket(rows, from, to, keys) {
  const start = new Date(from + 'T00:00:00')
  const end = new Date(to + 'T00:00:00')
  const days = Math.round((end - start) / 864e5) + 1
  const out = []
  if (days <= 62) {
    const map = Object.fromEntries(rows.map((r) => [String(r.d).slice(0, 10), r]))
    for (let i = 0; i < days; i++) {
      const d = new Date(start); d.setDate(d.getDate() + i)
      const k = iso(d); const r = map[k] || {}
      out.push({ label: k.slice(5), ...Object.fromEntries(keys.map((x) => [x, Number(r[x] || 0)])) })
    }
  } else {
    const m = {}
    rows.forEach((r) => {
      const k = String(r.d).slice(0, 7)
      m[k] = m[k] || Object.fromEntries(keys.map((x) => [x, 0]))
      keys.forEach((x) => { m[k][x] += Number(r[x] || 0) })
    })
    Object.keys(m).sort().forEach((k) => out.push({ label: k, ...m[k] }))
  }
  return out
}

function downloadCsv(filename, columns, rows) {
  const esc = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`
  const lines = [columns.map((c) => esc(c.header)).join(',')]
  rows.forEach((r) => lines.push(columns.map((c) => esc(c.value(r))).join(',')))
  const blob = new Blob(['\uFEFF' + lines.join('\n')], { type: 'text/csv;charset=utf-8;' })
  const a = document.createElement('a')
  a.href = URL.createObjectURL(blob)
  a.download = filename
  a.click()
  URL.revokeObjectURL(a.href)
}

// ---------- small components ----------
function Stat({ label, value, hint }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
      <div className="text-xs text-slate-500">{label}</div>
      <div className="mt-1 text-xl font-bold text-slate-800">{value}</div>
      {hint && <div className="text-xs text-slate-400">{hint}</div>}
    </div>
  )
}

function Panel({ title, children, action }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
      <div className="mb-3 flex items-center justify-between">
        <div className="text-sm font-semibold text-slate-700">{title}</div>
        {action}
      </div>
      {children}
    </div>
  )
}

function DataTable({ title, columns, rows, file }) {
  return (
    <Panel
      title={title}
      action={rows.length > 0 && (
        <button onClick={() => downloadCsv(file, columns, rows)}
          className="flex items-center gap-1.5 rounded-lg border border-indigo-600 px-3 py-1 text-xs font-semibold text-indigo-600 hover:bg-indigo-50">
          <Download size={13} /> Export CSV
        </button>
      )}
    >
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 text-left text-xs text-slate-500">
            <tr>{columns.map((c) => <th key={c.header} className={`p-2.5 ${c.right ? 'text-right' : ''}`}>{c.header}</th>)}</tr>
          </thead>
          <tbody>
            {rows.length === 0 && <tr><td colSpan={columns.length} className="p-6 text-center text-slate-400">Data nehe</td></tr>}
            {rows.map((r, i) => (
              <tr key={i} className="border-t border-slate-100">
                {columns.map((c) => <td key={c.header} className={`p-2.5 ${c.right ? 'text-right' : ''}`}>{c.render ? c.render(r) : c.value(r)}</td>)}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Panel>
  )
}

function Donut({ data, colors }) {
  const total = data.reduce((s, d) => s + d.value, 0)
  if (!total) return <div className="flex h-[220px] items-center justify-center text-sm text-slate-400">Data nehe</div>
  return (
    <ResponsiveContainer height={220}>
      <PieChart>
        <Pie data={data} dataKey="value" nameKey="name" innerRadius={55} outerRadius={85} paddingAngle={2} stroke="none">
          {data.map((d, i) => <Cell key={i} fill={colors[i % colors.length]} />)}
        </Pie>
        <Tooltip /><Legend />
      </PieChart>
    </ResponsiveContainer>
  )
}

const axis = { tick: { fontSize: 11, fill: '#64748b' }, tickLine: false }

// ---------- 3 reports ----------
function SalesReport({ d, range }) {
  const c = useThemeScale()
  const chart = bucket(d.daily, range.from, range.to, ['total'])
  const t = d.totals
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat label="Total sales" value={rs(t.total)} />
        <Stat label="Invoices" value={num(t.count)} />
        <Stat label="Average invoice" value={rs(t.average)} />
        <Stat label="Best day" value={t.best_day ? rs(t.best_day.total) : '-'} hint={t.best_day?.date} />
      </div>
      <Panel title="Sales trend">
        <ResponsiveContainer height={260}>
          <BarChart data={chart}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} />
            <XAxis dataKey="label" {...axis} /><YAxis {...axis} />
            <Tooltip formatter={(v) => rs(v)} />
            <Bar dataKey="total" name="Sales" fill={c[600]} radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </Panel>
      <DataTable title="By location" file="sales-by-location.csv" rows={d.by_location} columns={[
        { header: 'Location', value: (r) => r.name },
        { header: 'Invoices', value: (r) => r.cnt, right: true },
        { header: 'Sales (Rs.)', value: (r) => Number(r.total), render: (r) => rs(r.total), right: true },
      ]} />
      <DataTable title="Daily sales" file="sales-daily.csv" rows={d.daily} columns={[
        { header: 'Date', value: (r) => String(r.d).slice(0, 10) },
        { header: 'Invoices', value: (r) => r.cnt, right: true },
        { header: 'Sales (Rs.)', value: (r) => Number(r.total), render: (r) => rs(r.total), right: true },
      ]} />
    </div>
  )
}

function LoyaltyReport({ d, range }) {
  const c = useThemeScale()
  const chart = bucket(d.daily, range.from, range.to, ['earned', 'redeemed'])
  const t = d.totals
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat label="Points earned" value={num(t.earned)} />
        <Stat label="Points redeemed" value={num(t.redeemed)} />
        <Stat label="Net points" value={num(t.net)} />
        <Stat label="Redemption rate" value={t.rate + '%'} />
      </div>
      <div className="grid gap-4 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <Panel title="Earned vs redeemed">
            <ResponsiveContainer height={260}>
              <BarChart data={chart}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="label" {...axis} /><YAxis {...axis} />
                <Tooltip /><Legend />
                <Bar dataKey="earned" name="Earned" fill={c[600]} radius={[4, 4, 0, 0]} />
                <Bar dataKey="redeemed" name="Redeemed" fill={c[300]} radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </Panel>
        </div>
        <Panel title="Members by tier">
          <Donut data={d.tiers} colors={['#b45309', '#94a3b8', '#eab308']} />
        </Panel>
      </div>
      <DataTable title="Top customers" file="loyalty-top-customers.csv" rows={d.top} columns={[
        { header: 'Customer', value: (r) => r.name },
        { header: 'Phone', value: (r) => r.phone },
        { header: 'Earned', value: (r) => r.earned, right: true },
        { header: 'Redeemed', value: (r) => r.redeemed, right: true },
      ]} />
      <DataTable title="By location" file="loyalty-by-location.csv" rows={d.by_location} columns={[
        { header: 'Location', value: (r) => r.name },
        { header: 'Earned', value: (r) => Number(r.earned), render: (r) => num(r.earned), right: true },
        { header: 'Redeemed', value: (r) => Number(r.redeemed), render: (r) => num(r.redeemed), right: true },
      ]} />
    </div>
  )
}

function CustomersReport({ d, range }) {
  const c = useThemeScale()
  const chart = bucket(d.daily, range.from, range.to, ['cnt'])
  const palette = [c[600], c[400], c[800], c[300], c[500], c[700]]
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat label="New customers" value={num(d.totals.new)} />
        <Stat label="All customers" value={num(d.totals.total)} />
        <Stat label="Top group" value={d.by_group[0]?.name || '-'} hint={d.by_group[0] ? num(d.by_group[0].cnt) + ' new' : ''} />
      </div>
      <div className="grid gap-4 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <Panel title="New customers">
            <ResponsiveContainer height={260}>
              <BarChart data={chart}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="label" {...axis} /><YAxis allowDecimals={false} {...axis} />
                <Tooltip />
                <Bar dataKey="cnt" name="New customers" fill={c[600]} radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </Panel>
        </div>
        <Panel title="By group">
          <Donut data={d.by_group.map((g) => ({ name: g.name, value: Number(g.cnt) }))} colors={palette} />
        </Panel>
      </div>
      <DataTable title="New customers list (latest 100)" file="customers.csv" rows={d.recent} columns={[
        { header: 'Name', value: (r) => r.name },
        { header: 'Phone', value: (r) => r.phone },
        { header: 'Group', value: (r) => r.group },
        { header: 'Joined', value: (r) => String(r.joined).slice(0, 10) },
      ]} />
    </div>
  )
}

// ---------- page ----------
const TABS = [['sales', 'Sales', ShoppingCart], ['loyalty', 'Loyalty', Gift], ['customers', 'Customers', Users]]

export default function ReportsPage() {
  const P = presets()
  const [tab, setTab] = useState('sales')
  const [range, setRange] = useState({ from: P[3][1], to: P[3][2], label: 'This month' })
  const [locationId, setLocationId] = useState('')
  const [locations, setLocations] = useState([])
  const [data, setData] = useState(null)
  const [err, setErr] = useState(false)

  useEffect(() => { api.get('/settings/locations').then(({ data }) => setLocations(data)).catch(() => {}) }, [])

  useEffect(() => {
    setData(null); setErr(false)
    api.get(`/reports/${tab}`, { params: { from: range.from, to: range.to, location_id: tab !== 'customers' ? locationId || undefined : undefined } })
      .then(({ data }) => setData(data)).catch(() => setErr(true))
  }, [tab, range, locationId])

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-xl font-semibold text-slate-800">Reports</h1>
        <div className="flex flex-wrap items-center gap-2">
          {P.map(([label, from, to]) => (
            <button key={label} onClick={() => setRange({ from, to, label })}
              className={`rounded-full px-3 py-1 text-xs font-medium ${range.label === label ? 'bg-indigo-600 text-white' : 'bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-50'}`}>{label}</button>
          ))}
          <input type="date" value={range.from} onChange={(e) => setRange({ ...range, from: e.target.value, label: 'Custom' })} className="rounded-lg border border-slate-300 px-2 py-1 text-xs" />
          <span className="text-xs text-slate-400">to</span>
          <input type="date" value={range.to} onChange={(e) => setRange({ ...range, to: e.target.value, label: 'Custom' })} className="rounded-lg border border-slate-300 px-2 py-1 text-xs" />
          {tab !== 'customers' && (
            <select value={locationId} onChange={(e) => setLocationId(e.target.value)} className="rounded-lg border border-slate-300 px-2 py-1 text-xs">
              <option value="">All locations</option>
              {locations.map((l) => <option key={l.id} value={l.id}>{l.name}</option>)}
            </select>
          )}
        </div>
      </div>

      <div className="flex gap-2 border-b border-slate-200">
        {TABS.map(([k, label, Icon]) => (
          <button key={k} onClick={() => setTab(k)}
            className={`flex items-center gap-2 border-b-2 px-4 py-2.5 text-sm font-medium transition ${tab === k ? 'border-indigo-600 text-indigo-600' : 'border-transparent text-slate-500 hover:text-slate-700'}`}>
            <Icon size={16} /> {label}
          </button>
        ))}
      </div>

      {err && <div className="p-6 text-sm text-red-500">Report eka load wuna na.</div>}
      {!err && !data && <div className="animate-pulse p-6 text-sm text-slate-400">Load wenawa...</div>}
      {data && tab === 'sales' && <SalesReport d={data} range={range} />}
      {data && tab === 'loyalty' && <LoyaltyReport d={data} range={range} />}
      {data && tab === 'customers' && <CustomersReport d={data} range={range} />}
    </div>
  )
}