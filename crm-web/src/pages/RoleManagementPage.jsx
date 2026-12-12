import { useEffect, useState } from 'react'
import { Plus, Pencil, Trash2, X, Save, ShieldCheck, Users } from 'lucide-react'
import api from '../api'
import PermissionTreePicker from '../components/PermissionTreePicker'

const PROTECTED = 'Super Admin'

const field = (err) =>
  `w-full rounded-lg border px-3 py-2.5 text-sm outline-none transition focus:ring-2 focus:ring-indigo-500/30 ${err ? 'border-red-400' : 'border-slate-300 focus:border-indigo-500'}`

function RoleModal({ meta, role, onClose, onSaved }) {
  const editing = !!role
  const [name, setName] = useState(role?.name || '')
  const [perms, setPerms] = useState(role?.permissions || [])
  const [errors, setErrors] = useState({})
  const [busy, setBusy] = useState(false)

  const submit = async (ev) => {
    ev.preventDefault()
    if (!name.trim()) return setErrors({ name: 'Role nama oni' })
    setBusy(true)
    try {
      const payload = { name: name.trim(), permissions: perms }
      editing ? await api.put(`/admin/roles/${role.id}`, payload) : await api.post('/admin/roles', payload)
      onSaved()
    } catch (err) {
      const ae = err.response?.data?.errors
      setErrors(ae ? Object.fromEntries(Object.entries(ae).map(([k, v]) => [k, v[0]])) : { form: err.response?.data?.message || 'Save wune na.' })
    }
    setBusy(false)
  }

  return (
    <div className="fixed inset-0 z-[80] flex items-start justify-center overflow-y-auto bg-black/40 p-4">
      <form onSubmit={submit} className="my-8 w-full max-w-2xl space-y-4 rounded-2xl bg-white p-6 shadow-2xl">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-slate-800">{editing ? 'Edit role' : 'Add role'}</h2>
          <button type="button" onClick={onClose} className="rounded p-1 text-slate-400 hover:bg-slate-100"><X size={18} /></button>
        </div>

        <label className="block">
          <span className="mb-1 block text-xs font-medium text-slate-600">Role name</span>
          <input value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Cashier, Manager" className={field(errors.name)} />
          {errors.name && <span className="text-xs text-red-500">{errors.name}</span>}
        </label>

        <div>
          <div className="mb-2 flex items-center gap-2">
            <ShieldCheck size={16} className="text-indigo-600" />
            <span className="flex-1 text-sm font-semibold text-slate-700">Permissions <span className="font-normal text-slate-400">({perms.length}/{meta.permissions.length})</span></span>
            <button type="button" onClick={() => setPerms([...meta.permissions])} className="text-xs text-indigo-600 hover:underline">Select all</button>
            <button type="button" onClick={() => setPerms([])} className="text-xs text-slate-500 hover:underline">Clear</button>
          </div>
          <PermissionTreePicker tree={meta.tree} all={meta.permissions} value={perms} onChange={setPerms} />
        </div>

        {errors.form && <div className="rounded-lg bg-red-50 p-3 text-sm text-red-600">{errors.form}</div>}

        <div className="flex justify-end gap-2 pt-2">
          <button type="button" onClick={onClose} className="rounded-lg border border-slate-300 px-4 py-2 text-sm text-slate-600 hover:bg-slate-50">Cancel</button>
          <button disabled={busy} className="flex items-center gap-2 rounded-lg bg-indigo-600 px-5 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60">
            <Save size={16} /> {busy ? 'Saving...' : 'Save role'}
          </button>
        </div>
      </form>
    </div>
  )
}

export default function RoleManagementPage() {
  const [roles, setRoles] = useState([])
  const [meta, setMeta] = useState(null)
  const [modal, setModal] = useState(null)   // null | { role? }
  const [state, setState] = useState('loading')
  const [msg, setMsg] = useState('')

  const load = () => api.get('/admin/roles').then(({ data }) => { setRoles(data); setState('ready') }).catch(() => setState('error'))

  useEffect(() => { api.get('/admin/roles/meta').then(({ data }) => setMeta(data)).catch(() => setState('error')); load() }, [])

  const flash = (t) => { setMsg(t); setTimeout(() => setMsg(''), 3000) }

  const remove = async (r) => {
    if (!confirm(`"${r.name}" role eka delete karanna da?`)) return
    try { await api.delete(`/admin/roles/${r.id}`); flash('Delete kala.'); load() }
    catch (e) { flash(e.response?.data?.message || 'Delete wune na') }
  }

  if (state === 'error') return <div className="p-6 text-sm text-red-500">Roles load wuna na. (Permission / backend balanna)</div>
  if (!meta) return <div className="animate-pulse p-6 text-sm text-slate-400">Load wenawa...</div>

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold text-slate-800">Roles & Permissions</h1>
          <p className="text-sm text-slate-500">Role hadala, eka walata permissions dena. Users ta role eka assign karanne Users page eke.</p>
        </div>
        <button onClick={() => setModal({})}
          className="flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700">
          <Plus size={16} /> Add role
        </button>
      </div>

      {msg && <div className="rounded-lg bg-emerald-50 p-3 text-sm text-emerald-700">{msg}</div>}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {roles.length === 0 && <div className="col-span-full p-8 text-center text-slate-400">Roles nehe</div>}
        {roles.map((r) => {
          const locked = r.name === PROTECTED
          return (
            <div key={r.id} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2">
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-100 text-indigo-700"><ShieldCheck size={18} /></div>
                  <div className="font-semibold text-slate-800">{r.name}</div>
                </div>
                <div className="flex gap-1">
                  <button disabled={locked} onClick={() => setModal({ role: r })} title="Edit"
                    className="rounded p-1.5 text-slate-400 hover:bg-slate-100 hover:text-indigo-600 disabled:opacity-30"><Pencil size={16} /></button>
                  <button disabled={locked} onClick={() => remove(r)} title="Delete"
                    className="rounded p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-500 disabled:opacity-30"><Trash2 size={16} /></button>
                </div>
              </div>
              <div className="mt-3 flex items-center gap-4 text-sm text-slate-500">
                <span className="flex items-center gap-1.5"><Users size={14} /> {r.users_count} users</span>
                <span className="flex items-center gap-1.5"><ShieldCheck size={14} /> {locked ? 'All' : r.permissions.length} permissions</span>
              </div>
            </div>
          )
        })}
      </div>

      {modal && (
        <RoleModal meta={meta} role={modal.role} onClose={() => setModal(null)}
          onSaved={() => { setModal(null); flash('Save una.'); load() }} />
      )}
    </div>
  )
}