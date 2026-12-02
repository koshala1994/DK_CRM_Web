import { useEffect, useState } from 'react'
import api from '../api'
import PermissionTree from '../components/PermissionTree'
import { Can } from '../auth/Guards'

export default function RolesPage() {
  const [roles, setRoles] = useState([])
  const [tree, setTree] = useState([])
  const [current, setCurrent] = useState(null) // null = new role
  const [name, setName] = useState('')
  const [perms, setPerms] = useState([])
  const [msg, setMsg] = useState('')

  const load = async () => {
    const [r, t] = await Promise.all([api.get('/roles'), api.get('/permission-tree')])
    setRoles(r.data); setTree(t.data)
  }
  useEffect(() => { load() }, [])

  const pick = (role) => {
    setCurrent(role); setName(role?.name ?? ''); setPerms(role?.permissions ?? []); setMsg('')
  }

  const save = async () => {
    try {
      current
        ? await api.put(`/roles/${current.id}`, { name, permissions: perms })
        : await api.post('/roles', { name, permissions: perms })
      setMsg('Saved ✔'); pick(null); load()
    } catch (e) {
      setMsg(e.response?.data?.message || 'Error')
    }
  }

  const remove = async (role) => {
    if (!confirm(`Delete "${role.name}"?`)) return
    try { await api.delete(`/roles/${role.id}`); pick(null); load() }
    catch (e) { alert(e.response?.data?.message || 'Error') }
  }

  const locked = current?.name === 'Super Admin'

  return (
    <div className="grid grid-cols-12 gap-6">
      <div className="col-span-4 bg-white rounded-xl shadow p-4">
        <div className="flex justify-between items-center mb-3">
          <h2 className="font-bold text-lg">Roles</h2>
          <Can perm="roles.create">
            <button onClick={() => pick(null)} className="bg-blue-600 text-white px-3 py-1.5 rounded-lg text-sm">+ New Role</button>
          </Can>
        </div>
        {roles.map((r) => (
          <div key={r.id} onClick={() => pick(r)}
            className={`p-3 rounded-lg cursor-pointer mb-2 border ${current?.id === r.id ? 'border-blue-600 bg-blue-50' : 'border-slate-200'}`}>
            <div className="flex justify-between">
              <b>{r.name}</b>
              <Can perm="roles.delete">
                {r.name !== 'Super Admin' && (
                  <button onClick={(e) => { e.stopPropagation(); remove(r) }} className="text-red-500 text-xs">Delete</button>
                )}
              </Can>
            </div>
            <div className="text-xs text-slate-500">{r.users_count} users • {r.permissions.length} permissions</div>
          </div>
        ))}
      </div>

      <div className="col-span-8 bg-white rounded-xl shadow p-5">
        <h2 className="font-bold text-lg mb-3">{current ? `Edit: ${current.name}` : 'Create New Role'}</h2>
        <input value={name} onChange={(e) => setName(e.target.value)} disabled={locked}
          placeholder="Role name (eg: Cashier)" className="border rounded-lg px-3 py-2 w-full mb-4" />
        {locked
          ? <p className="text-slate-500">Super Admin ta okkoma permissions thiyenawa (edit karanna ba).</p>
          : <div className="border rounded-lg p-4 max-h-[55vh] overflow-auto">
              <PermissionTree tree={tree} selected={perms} onChange={setPerms} />
            </div>}
        <div className="mt-4 flex items-center gap-4">
          {!locked && (
            <button onClick={save} className="bg-blue-600 text-white px-5 py-2 rounded-lg">Save Role</button>
          )}
          <span className="text-sm text-slate-600">{msg}</span>
        </div>
      </div>
    </div>
  )
}