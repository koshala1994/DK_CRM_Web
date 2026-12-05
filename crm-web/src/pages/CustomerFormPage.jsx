import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { User, Phone, Gift, MapPin, Save, ArrowLeft } from 'lucide-react'
import api from '../api'

const empty = {
  name: '', nic: '', birthday: '', gender: '',
  phone: '', whatsapp: '', email: '', address: '',
  customer_group_id: '', is_loyalty: true, sms_opt_in: true, status: 'active',
}

/** Sri Lanka NIC eken birthday + gender hoyanawa
 *  old: 901234567V (9 digits + V/X)   new: 199012345678 (12 digits) */
function parseNic(raw) {
  const n = (raw || '').trim().toUpperCase()
  let year, days
  if (/^\d{9}[VX]$/.test(n)) { year = 1900 + Number(n.slice(0, 2)); days = Number(n.slice(2, 5)) }
  else if (/^\d{12}$/.test(n)) { year = Number(n.slice(0, 4)); days = Number(n.slice(4, 7)) }
  else return null

  let gender = 'male'
  if (days > 500) { gender = 'female'; days -= 500 }
  if (days < 1 || days > 366) return null

  // NIC eke February hama wita dina 29k widihata ganna nisa, leap nathi wasaravala 60 ta passe 1k adu karanawa
  const leap = (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0
  if (!leap && days > 59) days -= 1

  const d = new Date(Date.UTC(year, 0, days))
  if (isNaN(d)) return null
  return { birthday: d.toISOString().slice(0, 10), gender }
}

const inp = 'border border-slate-300 rounded-lg px-3 py-2 w-full focus:outline-none focus:ring-2 focus:ring-blue-500'

const Field = ({ label, error, hint, children }) => (
  <label className="block text-sm font-semibold text-slate-800">
    {label}
    <div className="mt-1 font-normal">{children}</div>
    {hint && !error && <p className="text-xs text-slate-500 mt-1 font-normal">{hint}</p>}
    {error && <p className="text-red-600 text-xs mt-1 font-normal">{error}</p>}
  </label>
)

const Section = ({ icon: Icon, title, children }) => (
  <div className="border border-slate-200 rounded-xl overflow-hidden">
    <div className="bg-slate-50 px-4 py-2.5 font-semibold flex items-center gap-2 text-slate-800">
      <Icon size={18} className="text-blue-600" /> {title}
    </div>
    <div className="p-4 grid grid-cols-2 gap-4">{children}</div>
  </div>
)

export default function CustomerFormPage() {
  const { id } = useParams()
  const nav = useNavigate()
  const [f, setF] = useState(empty)
  const [groups, setGroups] = useState([])
  const [errors, setErrors] = useState({})
  const [saving, setSaving] = useState(false)
  const [nicInfo, setNicInfo] = useState('')

  useEffect(() => {
    api.get('/customer-groups').then((r) => setGroups(r.data))
    if (id) {
      api.get(`/customers/${id}`).then((r) =>
        setF({
          ...empty, ...r.data,
          nic: r.data.nic ?? '', birthday: r.data.birthday ?? '', gender: r.data.gender ?? '',
          whatsapp: r.data.whatsapp ?? '', email: r.data.email ?? '', address: r.data.address ?? '',
          customer_group_id: r.data.customer_group_id ?? '',
        }))
    }
  }, [id])

  const set = (k) => (e) =>
    setF((s) => ({ ...s, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value }))

  const onNic = (e) => {
    const nic = e.target.value
    const p = parseNic(nic)
    setF((s) => ({ ...s, nic, ...(p ? { birthday: p.birthday, gender: p.gender } : {}) }))
    setNicInfo(p ? `NIC eken: ${p.birthday} • ${p.gender}` : '')
  }

  const submit = async (e) => {
    e.preventDefault()
    setErrors({})
    setSaving(true)
    const payload = Object.fromEntries(Object.entries(f).map(([k, v]) => [k, v === '' ? null : v]))
    try {
      id ? await api.put(`/customers/${id}`, payload) : await api.post('/customers', payload)
      nav('/customers')
    } catch (er) {
      const errs = er.response?.data?.errors ?? {}
      setErrors(Object.fromEntries(Object.entries(errs).map(([k, v]) => [k, v[0]])))
      if (!er.response?.data?.errors) alert(er.response?.data?.message || 'Save fail una')
    } finally {
      setSaving(false)
    }
  }

  return (
    <form onSubmit={submit} className="max-w-4xl space-y-5">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-extrabold text-slate-900">{id ? 'Edit Customer' : 'Register Customer'}</h1>
        <button type="button" onClick={() => nav('/customers')}
          className="text-slate-600 flex items-center gap-1 text-sm"><ArrowLeft size={16} /> Back</button>
      </div>

      <Section icon={User} title="Personal Details">
        <Field label="Full Name *" error={errors.name}>
          <input required className={inp} value={f.name} onChange={set('name')} placeholder="Nimali Perera" />
        </Field>
        <Field label="NIC" error={errors.nic} hint={nicInfo || '199012345678 nathnam 901234567V'}>
          <input className={inp} value={f.nic} onChange={onNic} maxLength={12} />
        </Field>
        <Field label="Birthday" error={errors.birthday} hint="Birthday SMS yawanne me dawasata">
          <input type="date" className={inp} value={f.birthday} onChange={set('birthday')} />
        </Field>
        <Field label="Gender" error={errors.gender}>
          <select className={inp} value={f.gender} onChange={set('gender')}>
            <option value="">-</option>
            <option value="male">Male</option>
            <option value="female">Female</option>
            <option value="other">Other</option>
          </select>
        </Field>
      </Section>

      <Section icon={Phone} title="Contact Details">
        <Field label="Contact No (SMS) *" error={errors.phone}>
          <input required className={inp} value={f.phone} onChange={set('phone')} placeholder="0771234567" />
        </Field>
        <Field label="WhatsApp No" error={errors.whatsapp}>
          <input className={inp} value={f.whatsapp} onChange={set('whatsapp')} placeholder="0771234567" />
        </Field>
        <Field label="Email" error={errors.email}>
          <input type="email" className={inp} value={f.email} onChange={set('email')} placeholder="name@email.com" />
        </Field>
        <div />
        <div className="col-span-2">
          <Field label="Address" error={errors.address}>
            <input className={inp} value={f.address} onChange={set('address')} />
          </Field>
        </div>
      </Section>

      <Section icon={Gift} title="Loyalty Settings">
        <Field label="Customer Group" error={errors.customer_group_id}>
          <select className={inp} value={f.customer_group_id} onChange={set('customer_group_id')}>
            <option value="">-</option>
            {groups.map((g) => <option key={g.id} value={g.id}>{g.name}</option>)}
          </select>
        </Field>
        <Field label="Status">
          <select className={inp} value={f.status} onChange={set('status')}>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>
        </Field>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" className="w-4 h-4" checked={f.is_loyalty} onChange={set('is_loyalty')} />
          Loyalty customer
        </label>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" className="w-4 h-4" checked={f.sms_opt_in} onChange={set('sms_opt_in')} />
          SMS / offers yawanna puluwan (consent)
        </label>
      </Section>

      <div className="flex gap-3">
        <button disabled={saving}
          className="bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white px-6 py-2.5 rounded-lg font-semibold flex items-center gap-2">
          <Save size={18} /> {saving ? 'Saving...' : id ? 'Update Customer' : 'Register Customer'}
        </button>
        <button type="button" onClick={() => nav('/customers')} className="border px-6 py-2.5 rounded-lg">Cancel</button>
      </div>
    </form>
  )
}