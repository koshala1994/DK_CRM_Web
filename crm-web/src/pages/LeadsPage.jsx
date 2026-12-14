import { useEffect, useRef, useState } from 'react'
import { Plus, Pencil, Trash2, Search, X, Save, Phone, Mail, CalendarClock } from 'lucide-react'
import api from '../api'

const STATUS_STYLE = {
  new:       'bg-sky-100 text-sky-700',
  contacted: 'bg-indigo-100 text-indigo-700',
  qualified: 'bg-violet-100 text-violet-700',
  proposal:  'bg-amber-100 text-amber-700',
  won:       'bg-emerald-100 text-emerald-700',
  lost:      'bg-slate-200 text-slate-600',
}

const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1)
const today = () => new Date().toISOString().slice(0, 10)

const field = (err) =>
  `w-full rounded-lg border px-3 py-2.5 text-sm outline-none transition focus:ring-2 focus:ring-indigo-500/30 ${err ? 'border-red-400' : 'border-slate-300 focus:border-indigo-500'}`

function LeadModal({ meta, lead, onClose, onSaved }) {
  const editing = !!lead
  const [form, setForm] = useState({
    name: lead?.name || '', phone: lead?.phone || '', email: lead?.email || '',
    source: lead?.source || 'walk-in', status: lead?.status || 'new',
    assigned_to: lead?.assigned_to || '', location_id: lead?.location_id || '',
    follow_up_at: lead?.follow_up_at || '', notes: lead?.notes || '',
  })
  const [errors, setErrors] = useState({})
  const [busy, setBusy] = useState(false)
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }))

  const submit = async (ev) => {
    ev.preventDefault()
    if (!form.name.trim()) return setErrors({ name: 'Nama oni' })
    setBusy(true)
    const payload = {
      ...form,
      assigned_to: form.assigned_to || null, location_id: form.location_id || null,
      follow_up_at: form.follow_up_at || null, phone: form.phone || null, email: form.email || null,
    }
    try {
      editing ? await api.put(`/leads/${lead.id}`, payload) : await api.post('/leads', payload)
      onSaved()
    } catch (err) {
      const ae = err.response?.data?.errors
      setErrors(ae ? Object.fromEntries(Object.entries(ae).map(([k, v]) => [k, v[0]])) : { form: err.response?.data?.message || 'Save wune na.' })
    }
    setBusy(false)
  }

  return (
    <div className="fixed inset-0 z-[80] flex items-start justify-center overflow-y-auto bg-black/40 p-4">
      <form onSubmit={submit} className="my-8 w-full max-w-xl space-y-4 rounded-2xl bg-white p-6 shadow-2xl">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-slate-800">{editing ? 'Edit lead' : 'Add lead'}</h2>
          <button type="button" onClick={onClose} className="rounded p-1 text-slate-400 hover:bg-slate-100"><X size={18} /></button>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block sm:col-span-2">
            <span className="mb-1 block text-xs font-medium text-slate-600">Name</span>
            <input value={form.name} onChange={set('name')} className={field(errors.name)} />
            {errors.name && <span className="text-xs text-red-500">{errors.name}</span>}
          </label>
          <label className="block">
            <span className="mb-1 block text-xs font-medium text-slate-600">Phone</span>
            <input value={form.phone} onChange={set('phone')} className={field(errors.phone)} />
          </label>
          <label className="block">
            <span className="mb-1 block text-xs font-medium text-slate-600">Email</span>
            <input type="email" value={form.email} onChange={set('email')} className={field(errors.email)} />
            {errors.email && <span className="text-xs text-red-500">{errors.email}</span>}
          </label>
          <label className="block">
            <span className="mb-1 block text-xs font-medium text-slate-600">Source</span>
            <select value={form.source} onChange={set('source')} className={field()}>
              {meta.sources.map((s) => <option key={s} value={s}>{cap(s)}</option>)}
            </select>
          </label>
          <label className="block">
            <span className="mb-1 block text-xs font-medium text-slate-600">Status</span>
            <select value={form.status} onChange={set('status')} className={field()}>
              {meta.statuses.map((s) => <option key={s} value={s}>{cap(s)}</option>)}
            </select>
          </label>
          <label className="block">
            <span className="mb-1 block text-xs font-medium text-slate-600">Assigned to</span>
            <select value={form.assigned_to} onChange={set('assigned_to')} className={field()}>
              <option value="">- Unassigned -</option>
              {meta.users.map((u) => <option key={u.id} value={u.id}>{u.name}</option>)}
            </select>
          </label>
          <label className="block">
            <span className="mb-1 block text-xs font-medium text-slate-600">Location</span>
            <select value={form.location_id} onChange={set('location_id')} className={field()}>
              <option value="">- No location -</option>
              {meta.locations.map((l) => <option key={l.id} value={l.id}>{l.name}</option>)}
            </select>
          </label>
          <label className="block sm:col-span-2">
            <span className="mb-1 block text-xs font-medium text-slate-600">Follow-up date</span>
            <input type="date" value={form.follow_up_at} onChange={set('follow_up_at')} className={field()} />
          </label>
          <label className="block sm:col-span-2">
            <span className="mb-1 block text-xs font-medium text-slate-600">Notes</span>
            <textarea rows={3} value={form.notes} onChange={set('notes')} className={field()} />
          </label>
        </div>

        {errors.form && <div className="rounded-lg bg-red-50 p-3 text-sm text-red-600">{errors.form}</div>}

        <div className="flex justify-end gap-2 pt-2">
          <button type="button" onClick={onClose} className="rounded-lg border border-slate-300 px-4 py-2 text-sm text-slate-600 hover:bg-slate-50">Cancel</button>
          <button disabled={busy} className="flex items-center gap-2 rounded-lg bg-indigo-600 px-5 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60">
            <Save size={16} /> {busy ? 'Saving...' : 'Save lead'}
          </button>
        </div>
      </form>
    </div>
  )
}

export default function LeadsPage() {
  const [meta, setMeta] = useState(null)
  const [leads, setLeads] = useState([])
  const [counts, setCounts] = useState({})
  const [filters, setFilters] = useState({ search: '', status: '', source: '', assigned_to: '' })
  const [modal, setModal] = useState(null)
  const [state, setState] = useState('loading')
  const [msg, setMsg] = useState('')
  const timer = useRef(null)

  const load = () =>
    api.get('/leads', { params: Object.fromEntries(Object.entries(filters).filter(([, v]) => v)) })
      .then(({ data }) => { setLeads(data.leads); setCounts(data.counts); setState('ready') })
      .catch(() => setState('error'))

  useEffect(() => { api.get('/leads/meta').then(({ data }) => setMeta(data)).catch(() => setState('error')) }, [])
  useEffect(() => { clearTimeout(timer.current); timer.current = setTimeout(load, 250); return () => clearTimeout(timer.current) }, [filters]) // eslint-disable-line

  const flash = (t) => { setMsg(t); setTimeout(() => setMsg(''), 3000) }
  const setF = (k) => (e) => setFilters((f) => ({ ...f, [k]: e.target.value }))

  const changeStatus = async (l, status) => {
    try { await api.patch(`/leads/${l.id}/status`, { status }); load() }
    catch (e) { flash(e.response?.data?.message || 'Status wenas wune na') }
  }

  const remove = async (l) => {
    if (!confirm(`"${l.name}" delete karanna da?`)) return
    try { await api.delete(`/leads/${l.id}`); flash('Delete kala.'); load() }
    catch (e) { flash(e.response?.data?.message || 'Delete wune na') }
  }

  if (state === 'error') return <div className="p-6 text-sm text-red-500">Leads load wuna na. (Permission / backend balanna)</div>
  if (!meta) return <div className="animate-pulse p-6 text-sm text-slate-400">Load wenawa...</div>

  const total = Object.values(counts).reduce((a, b) => a + Number(b), 0)

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold text-slate-800">Leads</h1>
          <p className="text-sm text-slate-500">Potential customers track karanna, follow-up dates saha status ekka.</p>
        </div>
        <button onClick={() => setModal({})}
          className="flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700">
          <Plus size={16} /> Add lead
        </button>
      </div>

      {/* status chips */}
      <div className="flex flex-wrap gap-2">
        <button onClick={() => setFilters((f) => ({ ...f, status: '' }))}
          className={`rounded-full border px-3 py-1 text-xs font-medium ${!filters.status ? 'border-indigo-600 bg-indigo-600 text-white' : 'border-slate-300 text-slate-600 hover:bg-slate-50'}`}>
          All ({total})
        </button>
        {meta.statuses.map((s) => (
          <button key={s} onClick={() => setFilters((f) => ({ ...f, status: f.status === s ? '' : s }))}
            className={`rounded-full border px-3 py-1 text-xs font-medium ${filters.status === s ? 'border-indigo-600 bg-indigo-600 text-white' : 'border-slate-300 text-slate-600 hover:bg-slate-50'}`}>
            {cap(s)} ({counts[s] || 0})
          </button>
        ))}
      </div>

      {/* filters */}
      <div className="flex flex-wrap gap-3">
        <div className="relative min-w-[220px] flex-1">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input value={filters.search} onChange={setF('search')} placeholder="Name / phone / email search..."
            className="w-full rounded-lg border border-slate-300 py-2 pl-9 pr-3 text-sm outline-none focus:border-indigo-500" />
        </div>
        <select value={filters.source} onChange={setF('source')} className="rounded-lg border border-slate-300 px-3 py-2 text-sm">
          <option value="">All sources</option>
          {meta.sources.map((s) => <option key={s} value={s}>{cap(s)}</option>)}
        </select>
        <select value={filters.assigned_to} onChange={setF('assigned_to')} className="rounded-lg border border-slate-300 px-3 py-2 text-sm">
          <option value="">All assignees</option>
          {meta.users.map((u) => <option key={u.id} value={u.id}>{u.name}</option>)}
        </select>
      </div>

      {msg && <div className="rounded-lg bg-emerald-50 p-3 text-sm text-emerald-700">{msg}</div>}

      <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 text-left text-xs text-slate-500">
            <tr>
              <th className="p-3">Lead</th><th className="p-3">Contact</th><th className="p-3">Source</th>
              <th className="p-3">Status</th><th className="p-3">Assigned</th><th className="p-3">Follow-up</th>
              <th className="p-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {leads.length === 0 && <tr><td colSpan={7} className="p-8 text-center text-slate-400">Leads nehe</td></tr>}
            {leads.map((l) => {
              const open = !['won', 'lost'].includes(l.status)
              const overdue = open && l.follow_up_at && l.follow_up_at < today()
              return (
                <tr key={l.id} className="border-t border-slate-100 align-top">
                  <td className="p-3">
                    <div className="font-medium text-slate-800">{l.name}</div>
                    {l.location && <div className="text-xs text-slate-500">{l.location}</div>}
                    {l.notes && <div className="mt-1 max-w-xs truncate text-xs text-slate-400" title={l.notes}>{l.notes}</div>}
                  </td>
                  <td className="p-3 text-slate-600">
                    {l.phone && <div className="flex items-center gap-1.5"><Phone size={13} /> {l.phone}</div>}
                    {l.email && <div className="flex items-center gap-1.5 text-xs"><Mail size={13} /> {l.email}</div>}
                    {!l.phone && !l.email && '-'}
                  </td>
                  <td className="p-3 text-slate-600">{cap(l.source)}</td>
                  <td className="p-3">
                    <select value={l.status} onChange={(e) => changeStatus(l, e.target.value)}
                      className={`rounded-full border-0 px-2.5 py-1 text-xs font-medium outline-none ${STATUS_STYLE[l.status]}`}>
                      {meta.statuses.map((s) => <option key={s} value={s}>{cap(s)}</option>)}
                    </select>
                  </td>
                  <td className="p-3 text-slate-600">{l.assignee || '-'}</td>
                  <td className="p-3">
                    {l.follow_up_at
                      ? <span className={`flex items-center gap-1.5 text-xs ${overdue ? 'font-semibold text-red-600' : 'text-slate-600'}`}>
                          <CalendarClock size={13} /> {l.follow_up_at}{overdue && ' (overdue)'}
                        </span>
                      : <span className="text-slate-400">-</span>}
                  </td>
                  <td className="p-3">
                    <div className="flex justify-end gap-1">
                      <button onClick={() => setModal({ lead: l })} title="Edit" className="rounded p-1.5 text-slate-400 hover:bg-slate-100 hover:text-indigo-600"><Pencil size={16} /></button>
                      <button onClick={() => remove(l)} title="Delete" className="rounded p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-500"><Trash2 size={16} /></button>
                    </div>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>

      {modal && (
        <LeadModal meta={meta} lead={modal.lead} onClose={() => setModal(null)}
          onSaved={() => { setModal(null); flash('Save una.'); load() }} />
      )}
    </div>
  )
}