import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Plus, Pencil, Trash2, Search } from 'lucide-react'
import api from '../api'
import Avatar from '../components/Avatar'
import { Can } from '../auth/Guards'

export default function CustomersPage() {
  const [rows, setRows] = useState({ data: [], total: 0, last_page: 1 })
  const [page, setPage] = useState(1)
  const [search, setSearch] = useState('')

  const load = (p = page, s = search) =>
    api.get('/customers', { params: { page: p, search: s || undefined } }).then((r) => setRows(r.data))

  useEffect(() => { load(page) }, [page])

  const doSearch = (e) => {
    e.preventDefault()
    setPage(1)
    load(1, search)
  }

  const del = async (c) => {
    if (!confirm(`"${c.name}" delete karanna da?`)) return
    await api.delete(`/customers/${c.id}`)
    load()
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-extrabold text-slate-900">All Customers</h1>
        <Can perm="customers.create">
          <Link to="/customers/new"
            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg inline-flex items-center gap-2 font-semibold">
            <Plus size={16} /> Add Customer
          </Link>
        </Can>
      </div>

      <form onSubmit={doSearch} className="relative w-96">
        <Search size={16} className="absolute left-3 top-3 text-slate-400" />
        <input value={search} onChange={(e) => setSearch(e.target.value)}
          placeholder="Search name, phone, NIC, email..."
          className="border rounded-lg pl-9 pr-3 py-2 w-full" />
      </form>

      <div className="bg-white rounded-xl shadow-sm overflow-hidden border border-slate-100">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 text-left">
            <tr className="[&>th]:p-3 [&>th]:font-semibold">
              <th>Customer</th><th>NIC</th><th>Birthday</th><th>Contact</th><th>Email</th>
              <th>Group</th><th>Points</th><th>Status</th><th></th>
            </tr>
          </thead>
          <tbody>
            {rows.data.map((c) => (
              <tr key={c.id} className="border-t [&>td]:p-3">
                <td>
                  <div className="flex items-center gap-2 font-semibold">
                    <Avatar name={c.name} size={32} /> {c.name}
                  </div>
                </td>
                <td>{c.nic ?? '-'}</td>
                <td>{c.birthday ?? '-'}</td>
                <td>{c.phone}</td>
                <td>{c.email ?? '-'}</td>
                <td>{c.group?.name ?? '-'}</td>
                <td><b className="text-blue-700">{c.points}</b></td>
                <td>
                  <span className={`px-2.5 py-1 rounded-full text-xs capitalize
                    ${c.status === 'active' ? 'bg-green-100 text-green-700' : 'bg-slate-200 text-slate-600'}`}>
                    {c.status}
                  </span>
                </td>
                <td>
                  <div className="flex gap-1.5">
                    <Can perm="customers.edit">
                      <Link to={`/customers/${c.id}/edit`} className="p-1.5 bg-blue-600 text-white rounded"><Pencil size={14} /></Link>
                    </Can>
                    <Can perm="customers.delete">
                      <button onClick={() => del(c)} className="p-1.5 bg-red-600 text-white rounded"><Trash2 size={14} /></button>
                    </Can>
                  </div>
                </td>
              </tr>
            ))}
            {rows.data.length === 0 && (
              <tr><td colSpan={9} className="p-8 text-center text-slate-400">Customers nehe</td></tr>
            )}
          </tbody>
        </table>

        <div className="flex justify-between items-center p-3 text-sm border-t">
          <span>{rows.total} customers</span>
          <div className="flex gap-2 items-center">
            <button disabled={page === 1} onClick={() => setPage(page - 1)}
              className="border px-3 py-1 rounded disabled:opacity-40">Prev</button>
            <span>{page} / {rows.last_page}</span>
            <button disabled={page >= rows.last_page} onClick={() => setPage(page + 1)}
              className="border px-3 py-1 rounded disabled:opacity-40">Next</button>
          </div>
        </div>
      </div>
    </div>
  )
}