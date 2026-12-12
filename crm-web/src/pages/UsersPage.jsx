import { useEffect, useRef, useState } from 'react'
import { Plus, Pencil, Trash2, Search, X, Power, Save, Eye, EyeOff } from 'lucide-react'
import api from '../api'

const field = (err) =>
  `w-full rounded-lg border px-3 py-2.5 text-sm outline-none transition focus:ring-2 focus:ring-indigo-500/30 ${err ? 'border-red-400' : 'border-slate-300 focus:border-indigo-500'}`

const initials = (n) => n.split(' ').map((p) => p[0]).slice(0, 2).join('').toUpperCase()

function UserModal({ meta, user, onClose, onSaved }) {
  const editing = !!user
  const [form, setForm] = useState({
    name: user?.name || '', email: user?.email || '', password: '',
    role: user?.role || meta.roles[0]?.name || '', location_id: user?.location_id || '',
    is_active: user?.is_active ?? true,
  })
  const [errors, setErrors] = useState({})
  const [showPw, setShowPw] = useState(false)
  const [busy, setBusy] = useState(false)

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }))
  const selectedRole = meta.roles.find((r) => r.name === form.role)

  const submit = async (ev) => {
    ev.preventDefault()
    const e = {}
    if (!form.name.trim()) e.name = 'Nama oni'
    if (!/^\S+@\S+\.\S+$/.test(form.email)) e.email = 'Hari email ekak danna'
    if (!editing && form.password.length < 8) e.password = 'Password eka characters 8k wath wenna one'
    if (editing && form.password && form.password.length < 8) e.password = 'Characters 8k wath wenna one'
    if (!form.role) e.role = 'Role ekak thoranna'
    setErrors(e)
    if (Object.keys(e).length) return

    setBusy(true)
    const payload = { ...form, location_id: form.location_id || null, password: form.password || undefined }
    try {
      editing ? await api.put(`/admin/users/${user.id}`, payload) : await api.post('/admin/users', payload)
      onSaved()
    } catch (err) {
      const ae = err.response?.data?.errors
      setErrors(ae ? Object.fromEntries(Object.entries(ae).map(([k, v]) => [k, v[0]])) : { form: err.response?.data?.message || 'Save wune na.' })
    }
    setBusy(false)
  }

  return (
    <div className="fixed inset-0 z-[80] flex items-start justify-center overflow-y-auto bg-black/40 p-4">
      <form onSubmit={submit} className="my-8 w-full max-w-lg space-y-4 rounded-2xl bg-white p-6 shadow-2xl">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-slate-800">{editing ? 'Edit user' : 'Add user'}</h2>
          <button type="button" onClick={onClose} className="rounded p-1 text-slate-400 hover:bg-slate-100"><X size={18} /></button>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block">
            <span className="mb-1 block text-xs font-medium text-slate-600">Name</span>
            <input value={form.name} onChange={set('name')} className={field(errors.name)} />
            {errors.name && <span className="text-xs text-red-500">{errors.name}</span>}
          </label>
          <label className="block">
            <span className="mb-1 block text-xs font-medium text-slate-600">Email</span>
            <input type="email" value={form.email} onChange={set('email')} className={field(errors.email)} />
            {errors.email && <span className="text-xs text-red-500">{errors.email}</span>}
          </label>
          <label className="block sm:col-span-2">
            <span className="mb-1 block text-xs font-medium text-slate-600">Password {editing && <span className="text-slate-400">(wenas karanna one nam witharak)</span>}</span>
            <div className="relative">
              <input type={showPw ? 'text' : 'password'} value={form.password} onChange={set('password')} autoComplete="new-password" className={field(errors.password) + ' pr-10'} />
              <button type="button" onClick={() => setShowPw((s) => !s)} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400">
                {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
            {errors.password && <span className="text-xs text-red-500">{errors.password}</span>}
          </label>
          <label className="block">
            <span className="mb-1 block text-xs font-medium text-slate-600">Role</span>
            <select value={form.role} onChange={set('role')} className={field(errors.role)}>
              {meta.roles.map((r) => <option key={r.id} value={r.name}>{r.name}</option>)}
            </select>
            {selectedRole && <span className="text-xs text-slate-400">{selectedRole.permissions_count} permissions</span>}
            {errors.role && <span className="text-xs text-red-500">{errors.role}</span>}
          </label>
          <label className="block">
            <span className="mb-1 block text-xs font-medium text-slate-600">Location</span>
            <select value={form.location_id} onChange={set('location_id')} className={field(errors.location_id)}>
              <option value="">- No location -</option>
              {meta.locations.map((l) => <option key={l.id} value={l.id}>{l.name}</option>)}
            </select>
          </label>
          <label className="flex items-center justify-between rounded-lg border border-slate-200 px-3 py-2.5 sm:col-span-2">
            <span className="text-sm font-medium text-slate-700">Active</span>
            <button type="button" role="switch" aria-checked={form.is_active} onClick={() => setForm((f) => ({ ...f, is_active: !f.is_active }))}
              className={`relative h-6 w-11 rounded-full transition ${form.is_active ? 'bg-indigo-600' : 'bg-slate-300'}`}>
              <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all ${form.is_active ? 'left-[22px]' : 'left-0.5'}`} />
            </button>
          </label>
        </div>

        {errors.form && <div className="rounded-lg bg-red-50 p-3 text-sm text-red-600">{errors.form}</div>}

        <div className="flex justify-end gap-2 pt-2">
          <button type="button" onClick={onClose} className="rounded-lg border border-slate-300 px-4 py-2 text-sm text-slate-600 hover:bg-slate-50">Cancel</button>
          <button disabled={busy} className="flex items-center gap-2 rounded-lg bg-indigo-600 px-5 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60">
            <Save size={16} /> {busy ? 'Saving...' : 'Save user'}
          </button>
        </div>
      </form>
    </div>
  )
}

export default function UsersPage() {
  const [meta, setMeta] = useState(null)
  const [users, setUsers] = useState([])
  const [search, setSearch] = useState('')
  const [role, setRole] = useState('')
  const [modal, setModal] = useState(null)
  const [state, setState] = useState('loading')
  const [msg, setMsg] = useState('')
  const timer = useRef(null)

  const load = () =>
    api.get('/admin/users', { params: { search: search || undefined, role: role || undefined } })
      .then(({ data }) => { setUsers(data); setState('ready') })
      .catch(() => setState('error'))

  useEffect(() => { api.get('/admin/users/meta').then(({ data }) => setMeta(data)).catch(() => setState('error')) }, [])
  useEffect(() => { clearTimeout(timer.current); timer.current = setTimeout(load, 250); return () => clearTimeout(timer.current) }, [search, role]) // eslint-disable-line

  const flash = (t) => { setMsg(t); setTimeout(() => setMsg(''), 3000) }

  const toggleStatus = async (u) => {
    try { await api.patch(`/admin/users/${u.id}/status`); flash(u.is_active ? 'Deactivate kala.' : 'Activate kala.'); load() }
    catch (e) { flash(e.response?.data?.message || 'Wune na') }
  }

  const remove = async (u) => {
    if (!confirm(`"${u.name}" delete karanna da?`)) return
    try { await api.delete(`/admin/users/${u.id}`); flash('Delete kala.'); load() }
    catch (e) { flash(e.response?.data?.message || 'Delete wune na') }
  }

  if (state === 'error') return <div className="p-6 text-sm text-red-500">Users load wuna na. (Permission / backend balanna)</div>
  if (!meta) return <div className="animate-pulse p-6 text-sm text-slate-400">Load wenawa...</div>

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold text-slate-800">Users</h1>
          <p className="text-sm text-slate-500">System eka use karana ayage accounts. Role eka thoranna (roles hadanne Roles & Permissions page eke).</p>
        </div>
        <button onClick={() => setModal({})}
          className="flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700">
          <Plus size={16} /> Add user
        </button>
      </div>

      <div className="flex flex-wrap gap-3">
        <div className="relative min-w-[220px] flex-1">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Name / email search..."
            className="w-full rounded-lg border border-slate-300 py-2 pl-9 pr-3 text-sm outline-none focus:border-indigo-500" />
        </div>
        <select value={role} onChange={(e) => setRole(e.target.value)} className="rounded-lg border border-slate-300 px-3 py-2 text-sm">
          <option value="">All roles</option>
          {meta.roles.map((r) => <option key={r.id} value={r.name}>{r.name}</option>)}
        </select>
      </div>

      {msg && <div className="rounded-lg bg-emerald-50 p-3 text-sm text-emerald-700">{msg}</div>}

      <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 text-left text-xs text-slate-500">
            <tr><th className="p-3">User</th><th className="p-3">Role</th><th className="p-3">Location</th><th className="p-3">Status</th><th className="p-3 text-right">Actions</th></tr>
          </thead>
          <tbody>
            {users.length === 0 && <tr><td colSpan={5} className="p-8 text-center text-slate-400">Users nehe</td></tr>}
            {users.map((u) => (
              <tr key={u.id} className="border-t border-slate-100">
                <td className="p-3">
                  <div className="flex items-center gap-3">
                    {u.avatar_url
                      ? <img src={u.avatar_url} alt="" className="h-9 w-9 rounded-full object-cover" />
                      : <div className="flex h-9 w-9 items-center justify-center rounded-full bg-indigo-100 text-xs font-bold text-indigo-700">{initials(u.name)}</div>}
                    <div>
                      <div className="font-medium text-slate-800">{u.name}</div>
                      <div className="text-xs text-slate-500">{u.email}</div>
                    </div>
                  </div>
                </td>
                <td className="p-3"><span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-medium text-indigo-700">{u.role || '-'}</span></td>
                <td className="p-3 text-slate-600">{u.location || '-'}</td>
                <td className="p-3">
                  <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${u.is_active ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-200 text-slate-600'}`}>
                    {u.is_active ? 'Active' : 'Inactive'}
                  </span>
                </td>
                <td className="p-3">
                  <div className="flex justify-end gap-1">
                    <button onClick={() => setModal({ user: u })} title="Edit" className="rounded p-1.5 text-slate-400 hover:bg-slate-100 hover:text-indigo-600"><Pencil size={16} /></button>
                    <button onClick={() => toggleStatus(u)} title={u.is_active ? 'Deactivate' : 'Activate'} className="rounded p-1.5 text-slate-400 hover:bg-slate-100 hover:text-amber-600"><Power size={16} /></button>
                    <button onClick={() => remove(u)} title="Delete" className="rounded p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-500"><Trash2 size={16} /></button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {modal && (
        <UserModal meta={meta} user={modal.user} onClose={() => setModal(null)}
          onSaved={() => { setModal(null); flash('Save una.'); load() }} />
      )}
    </div>
  )
}