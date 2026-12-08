import { useEffect, useState } from 'react'
import { Building2, MapPin, Phone, Save, CheckCircle2, AlertCircle, Plus, Pencil, Trash2, X, Store } from 'lucide-react'
import api from '../api'

const field = (err) =>
  `w-full rounded-lg border px-3 py-2.5 text-sm outline-none transition focus:ring-2 focus:ring-indigo-500/30 ${err ? 'border-red-400' : 'border-slate-300 focus:border-indigo-500'}`

function CompanyCard() {
  const [form, setForm] = useState({ name: '', contact_no: '' })
  const [errors, setErrors] = useState({})
  const [state, setState] = useState('loading')
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    api.get('/settings/company').then(({ data }) => { setForm(data); setState('ready') }).catch(() => setState('error'))
  }, [])

  const set = (k) => (e) => { setForm((f) => ({ ...f, [k]: e.target.value })); setSaved(false) }

  const save = async (ev) => {
    ev.preventDefault()
    const e = {}
    if (!form.name.trim()) e.name = 'Company name oni'
    if (!/^[0-9+\-\s]{7,15}$/.test(form.contact_no.trim())) e.contact_no = 'Hari contact number ekak danna'
    setErrors(e)
    if (Object.keys(e).length) return
    setState('saving')
    try {
      const { data } = await api.put('/settings/company', form)
      setForm(data); setSaved(true)
    } catch (err) {
      const ae = err.response?.data?.errors
      setErrors(ae ? Object.fromEntries(Object.entries(ae).map(([k, v]) => [k, v[0]])) : { form: 'Save wune na' })
    }
    setState('ready')
  }

  return (
    <form onSubmit={save} className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
        <Building2 size={18} className="text-indigo-600" /><h2 className="font-semibold text-slate-800">Company details</h2>
      </div>
      {state === 'loading' && <div className="animate-pulse py-4 text-sm text-slate-400">Load wenawa...</div>}
      {state === 'error' && <div className="py-4 text-sm text-red-500">Load wuna na. Refresh karanna.</div>}
      {(state === 'ready' || state === 'saving') && (
        <>
          <label className="block">
            <span className="mb-1 flex items-center gap-1.5 text-xs font-medium text-slate-600"><Building2 size={13} /> Company name</span>
            <input value={form.name} onChange={set('name')} className={field(errors.name)} />
            {errors.name && <span className="text-xs text-red-500">{errors.name}</span>}
          </label>
          <label className="block">
            <span className="mb-1 flex items-center gap-1.5 text-xs font-medium text-slate-600"><Phone size={13} /> Contact no</span>
            <input value={form.contact_no} onChange={set('contact_no')} inputMode="tel" className={field(errors.contact_no)} />
            {errors.contact_no && <span className="text-xs text-red-500">{errors.contact_no}</span>}
          </label>
          {errors.form && <div className="flex items-center gap-2 rounded-lg bg-red-50 p-3 text-sm text-red-600"><AlertCircle size={16} /> {errors.form}</div>}
          {saved && <div className="flex items-center gap-2 rounded-lg bg-emerald-50 p-3 text-sm text-emerald-700"><CheckCircle2 size={16} /> Save una.</div>}
          <div className="flex justify-end">
            <button disabled={state === 'saving'} className="flex items-center gap-2 rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60">
              <Save size={16} /> {state === 'saving' ? 'Saving...' : 'Save'}
            </button>
          </div>
        </>
      )}
    </form>
  )
}

function LocationsCard() {
  const empty = { id: null, name: '', address: '' }
  const [list, setList] = useState([])
  const [form, setForm] = useState(empty)
  const [errors, setErrors] = useState({})
  const [busy, setBusy] = useState(false)

  const load = () => api.get('/settings/locations').then(({ data }) => setList(data))
  useEffect(() => { load() }, [])

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }))

  const save = async (ev) => {
    ev.preventDefault()
    const e = {}
    if (!form.name.trim()) e.name = 'Location name oni (e.g. Maharagama)'
    if (!form.address.trim()) e.address = 'Address oni'
    setErrors(e)
    if (Object.keys(e).length) return
    setBusy(true)
    try {
      if (form.id) await api.put(`/settings/locations/${form.id}`, form)
      else await api.post('/settings/locations', form)
      setForm(empty); await load()
    } catch (err) {
      const ae = err.response?.data?.errors
      if (ae) setErrors(Object.fromEntries(Object.entries(ae).map(([k, v]) => [k, v[0]])))
    }
    setBusy(false)
  }

  const remove = async (l) => {
    if (!confirm(`"${l.name}" delete karanna da?`)) return
    await api.delete(`/settings/locations/${l.id}`); load()
  }

  return (
    <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
        <Store size={18} className="text-indigo-600" /><h2 className="font-semibold text-slate-800">Locations (branches)</h2>
      </div>

      <div className="space-y-2">
        {list.length === 0 && <div className="py-4 text-center text-sm text-slate-400">Locations nehe. Yatin add karanna.</div>}
        {list.map((l) => (
          <div key={l.id} className="flex items-start gap-3 rounded-xl border border-slate-200 p-3">
            <MapPin size={18} className="mt-0.5 shrink-0 text-indigo-500" />
            <div className="min-w-0 flex-1">
              <div className="text-sm font-semibold text-slate-800">{l.name}</div>
              <div className="text-xs text-slate-500">{l.address}</div>
            </div>
            <button onClick={() => { setForm(l); setErrors({}) }} className="rounded p-1.5 text-slate-400 hover:bg-slate-100 hover:text-indigo-600"><Pencil size={16} /></button>
            <button onClick={() => remove(l)} className="rounded p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-500"><Trash2 size={16} /></button>
          </div>
        ))}
      </div>

      <form onSubmit={save} className="space-y-3 rounded-xl bg-slate-50 p-4">
        <div className="flex items-center justify-between text-sm font-semibold text-slate-700">
          {form.id ? 'Location edit karanna' : 'Aluth location ekak'}
          {form.id && <button type="button" onClick={() => { setForm(empty); setErrors({}) }} className="text-slate-400 hover:text-slate-600"><X size={16} /></button>}
        </div>
        <label className="block">
          <span className="mb-1 block text-xs font-medium text-slate-600">Location (branch name)</span>
          <input value={form.name} onChange={set('name')} placeholder="Maharagama" className={field(errors.name)} />
          {errors.name && <span className="text-xs text-red-500">{errors.name}</span>}
        </label>
        <label className="block">
          <span className="mb-1 block text-xs font-medium text-slate-600">Address</span>
          <input value={form.address} onChange={set('address')} placeholder="No 1, High Level Rd, Maharagama" className={field(errors.address)} />
          {errors.address && <span className="text-xs text-red-500">{errors.address}</span>}
        </label>
        <button disabled={busy} className="flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60">
          {form.id ? <><Save size={15} /> Update</> : <><Plus size={15} /> Add location</>}
        </button>
      </form>
    </div>
  )
}

export default function SettingsPage() {
  return (
    <div className="mx-auto max-w-2xl space-y-5">
      <div>
        <h1 className="text-xl font-semibold text-slate-800">Settings</h1>
        <p className="text-sm text-slate-500">Company details saha locations. Support chat eka meka auto gannawa.</p>
      </div>
      <CompanyCard />
      <LocationsCard />
    </div>
  )
}