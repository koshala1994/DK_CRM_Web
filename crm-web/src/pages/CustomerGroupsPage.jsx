import { useEffect, useState } from 'react'
import { Plus, Pencil, Trash2, X, Users, Percent, Star } from 'lucide-react'
import api from '../api'
import { Can } from '../auth/Guards'

const empty = {
  id: null, name: '', description: '', discount_percent: 0,
  points_multiplier: 1, color: '#2563eb', is_active: true,
}
const inp = 'border border-slate-300 rounded-lg px-3 py-2 w-full focus:outline-none focus:ring-2 focus:ring-blue-500'

export default function CustomerGroupsPage() {
  const [groups, setGroups] = useState([])
  const [form, setForm] = useState(null) // null = modal close
  const [errors, setErrors] = useState({})
  const [saving, setSaving] = useState(false)

  const load = () => api.get('/groups').then((r) => setGroups(r.data))
  useEffect(() => { load() }, [])

  const set = (k) => (e) =>
    setForm((s) => ({ ...s, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value }))

  const save = async (e) => {
    e.preventDefault()
    setErrors({}); setSaving(true)
    try {
      form.id ? await api.put(`/groups/${form.id}`, form) : await api.post('/groups', form)
      setForm(null); load()
    } catch (er) {
      const errs = er.response?.data?.errors ?? {}
      setErrors(Object.fromEntries(Object.entries(errs).map(([k, v]) => [k, v[0]])))
      if (!er.response?.data?.errors) alert(er.response?.data?.message || 'Save fail una')
    } finally { setSaving(false) }
  }

  const del = async (g) => {
    if (!confirm(`"${g.name}" delete karanna da?`)) return
    try { await api.delete(`/groups/${g.id}`); load() }
    catch (er) { alert(er.response?.data?.message || 'Delete fail una') }
  }

  return (
    <div className="space-y-5">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">Customer Groups</h1>
          <p className="text-sm text-slate-600">Customers group karala discount / points rate wenas karanna</p>
        </div>
        <Can perm="customer_groups.manage">
          <button onClick={() => { setErrors({}); setForm(empty) }}
            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-semibold inline-flex items-center gap-2">
            <Plus size={16} /> New Group
          </button>
        </Can>
      </div>

      <div className="grid grid-cols-3 gap-5">
        {groups.map((g) => (
          <div key={g.id} className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
            <div className="h-2" style={{ background: g.color }} />
            <div className="p-5 space-y-3">
              <div className="flex justify-between items-start">
                <div>
                  <h3 className="text-lg font-bold flex items-center gap-2">
                    <span className="w-3 h-3 rounded-full" style={{ background: g.color }} /> {g.name}
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">{g.description || 'Description nehe'}</p>
                </div>
                <span className={`text-xs px-2 py-0.5 rounded-full ${g.is_active ? 'bg-green-100 text-green-700' : 'bg-slate-200 text-slate-600'}`}>
                  {g.is_active ? 'Active' : 'Inactive'}
                </span>
              </div>

              <div className="grid grid-cols-3 gap-2 text-center">
                <div className="bg-blue-50 rounded-lg py-2">
                  <Users size={16} className="mx-auto text-blue-600" />
                  <div className="font-bold">{g.customers_count}</div>
                  <div className="text-[11px] text-slate-600">Customers</div>
                </div>
                <div className="bg-green-50 rounded-lg py-2">
                  <Percent size={16} className="mx-auto text-green-600" />
                  <div className="font-bold">{Number(g.discount_percent)}%</div>
                  <div className="text-[11px] text-slate-600">Discount</div>
                </div>
                <div className="bg-orange-50 rounded-lg py-2">
                  <Star size={16} className="mx-auto text-orange-500" />
                  <div className="font-bold">x{Number(g.points_multiplier)}</div>
                  <div className="text-[11px] text-slate-600">Points</div>
                </div>
              </div>

              <Can perm="customer_groups.manage">
                <div className="flex gap-2 pt-1">
                  <button onClick={() => { setErrors({}); setForm({ ...g }) }}
                    className="flex-1 border border-blue-600 text-blue-600 rounded-lg py-1.5 text-sm inline-flex items-center justify-center gap-1">
                    <Pencil size={14} /> Edit
                  </button>
                  <button onClick={() => del(g)}
                    className="flex-1 bg-red-600 text-white rounded-lg py-1.5 text-sm inline-flex items-center justify-center gap-1">
                    <Trash2 size={14} /> Delete
                  </button>
                </div>
              </Can>
            </div>
          </div>
        ))}

        {groups.length === 0 && (
          <div className="col-span-3 text-center text-slate-400 py-16 bg-white rounded-xl">Groups nehe. "New Group" click karanna.</div>
        )}
      </div>

      {/* Modal */}
      {form && (
        <div className="fixed inset-0 bg-black/40 z-50 grid place-items-center p-4">
          <form onSubmit={save} className="bg-white rounded-2xl w-full max-w-lg p-6 space-y-4">
            <div className="flex justify-between items-center">
              <h3 className="font-bold text-lg">{form.id ? 'Edit Group' : 'New Group'}</h3>
              <button type="button" onClick={() => setForm(null)}><X /></button>
            </div>

            <label className="block text-sm font-semibold">Group Name *
              <input required className={`${inp} mt-1 font-normal`} value={form.name} onChange={set('name')} placeholder="Gold" />
              {errors.name && <p className="text-red-600 text-xs mt-1 font-normal">{errors.name}</p>}
            </label>

            <label className="block text-sm font-semibold">Description
              <input className={`${inp} mt-1 font-normal`} value={form.description ?? ''} onChange={set('description')} />
            </label>

            <div className="grid grid-cols-3 gap-3">
              <label className="block text-sm font-semibold">Discount %
                <input type="number" step="0.01" min="0" max="100" className={`${inp} mt-1 font-normal`}
                  value={form.discount_percent} onChange={set('discount_percent')} />
                {errors.discount_percent && <p className="text-red-600 text-xs mt-1 font-normal">{errors.discount_percent}</p>}
              </label>
              <label className="block text-sm font-semibold">Points x
                <input type="number" step="0.01" min="0" max="10" className={`${inp} mt-1 font-normal`}
                  value={form.points_multiplier} onChange={set('points_multiplier')} />
              </label>
              <label className="block text-sm font-semibold">Color
                <input type="color" className="mt-1 h-[42px] w-full border rounded-lg p-1" value={form.color} onChange={set('color')} />
              </label>
            </div>

            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" className="w-4 h-4" checked={form.is_active} onChange={set('is_active')} /> Active
            </label>

            <div className="flex gap-3 pt-2">
              <button disabled={saving} className="bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white px-6 py-2.5 rounded-lg font-semibold">
                {saving ? 'Saving...' : 'Save Group'}
              </button>
              <button type="button" onClick={() => setForm(null)} className="border px-6 py-2.5 rounded-lg">Cancel</button>
            </div>
          </form>
        </div>
      )}
    </div>
  )
}