import { useEffect, useMemo, useState } from 'react'
import { Gift, Coins, Medal, PartyPopper, MessageSquare, Save, CheckCircle2, AlertCircle } from 'lucide-react'
import api from '../api'

const NUM_FIELDS = [
  'rupees_per_point', 'silver_multiplier', 'gold_multiplier', 'point_value', 'min_redeem_points',
  'max_redeem_percent', 'points_expiry_months', 'welcome_points', 'birthday_points',
  'silver_min_points', 'gold_min_points',
]

const rs = (n) => 'Rs. ' + Number(n || 0).toLocaleString('en-LK', { maximumFractionDigits: 2 })

function Toggle({ checked, onChange, label, hint }) {
  return (
    <label className="flex cursor-pointer items-center justify-between gap-4">
      <span>
        <span className="block text-sm font-medium text-slate-800">{label}</span>
        {hint && <span className="block text-xs text-slate-500">{hint}</span>}
      </span>
      <button type="button" role="switch" aria-checked={checked} onClick={() => onChange(!checked)}
        className={`relative h-6 w-11 shrink-0 rounded-full transition ${checked ? 'bg-indigo-600' : 'bg-slate-300'}`}>
        <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all ${checked ? 'left-[22px]' : 'left-0.5'}`} />
      </button>
    </label>
  )
}

function Card({ icon: Icon, title, children }) {
  return (
    <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
        <Icon size={18} className="text-indigo-600" />
        <h2 className="font-semibold text-slate-800">{title}</h2>
      </div>
      {children}
    </div>
  )
}

export default function LoyaltySettingsPage() {
  const [form, setForm] = useState(null)
  const [orig, setOrig] = useState(null)
  const [errors, setErrors] = useState({})
  const [state, setState] = useState('loading')   // loading | ready | saving | error
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    api.get('/loyalty/settings')
      .then(({ data }) => { setForm(data); setOrig(data); setState('ready') })
      .catch(() => setState('error'))
  }, [])

  const dirty = useMemo(() => form && JSON.stringify(form) !== JSON.stringify(orig), [form, orig])

  const set = (k) => (e) => { setForm((f) => ({ ...f, [k]: e.target.value })); setSaved(false) }
  const setBool = (k) => (v) => { setForm((f) => ({ ...f, [k]: v })); setSaved(false) }

  const validate = () => {
    const e = {}
    const n = (k) => Number(form[k])
    if (!(n('rupees_per_point') >= 1)) e.rupees_per_point = 'Rs. 1 wada wadi wenna one'
    if (n('silver_multiplier') < 1) e.silver_multiplier = '1 wada adu wenna bae'
    if (n('gold_multiplier') < n('silver_multiplier')) e.gold_multiplier = 'Silver wada adu wenna bae'
    if (n('point_value') < 0) e.point_value = 'Waradi value ekak'
    if (n('max_redeem_percent') < 1 || n('max_redeem_percent') > 100) e.max_redeem_percent = '1 - 100 athara'
    if (n('gold_min_points') <= n('silver_min_points')) e.gold_min_points = 'Silver eka wada wadi wenna one'
    for (const k of NUM_FIELDS) if (form[k] === '' || Number.isNaN(n(k))) e[k] = e[k] || 'Number ekak danna'
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const save = async (ev) => {
    ev.preventDefault()
    if (!validate()) return
    setState('saving')
    try {
      const payload = { ...form }
      for (const k of NUM_FIELDS) payload[k] = Number(payload[k])
      const { data } = await api.put('/loyalty/settings', payload)
      setForm(data); setOrig(data); setSaved(true); setErrors({})
    } catch (err) {
      const ae = err.response?.data?.errors
      setErrors(ae ? Object.fromEntries(Object.entries(ae).map(([k, v]) => [k, v[0]])) : { form: 'Save wune na. Aye try karanna.' })
    }
    setState('ready')
  }

  if (state === 'loading') return <div className="animate-pulse p-6 text-sm text-slate-400">Load wenawa...</div>
  if (state === 'error') return <div className="p-6 text-sm text-red-500">Settings load wuna na. Page eka refresh karanna.</div>

  const field = (k) =>
    `w-full rounded-lg border px-3 py-2.5 text-sm outline-none transition focus:ring-2 focus:ring-indigo-500/30 ${errors[k] ? 'border-red-400' : 'border-slate-300 focus:border-indigo-500'}`

  const Num = ({ k, label, suffix, prefix, step = '1', hint }) => (
    <label className="block">
      <span className="mb-1 block text-xs font-medium text-slate-600">{label}</span>
      <div className="relative">
        {prefix && <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm text-slate-400">{prefix}</span>}
        <input type="number" inputMode="decimal" step={step} min="0" value={form[k]} onChange={set(k)}
          className={field(k) + (prefix ? ' pl-10' : '') + (suffix ? ' pr-16' : '')} />
        {suffix && <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-xs text-slate-400">{suffix}</span>}
      </div>
      {hint && !errors[k] && <span className="text-xs text-slate-400">{hint}</span>}
      {errors[k] && <span className="text-xs text-red-500">{errors[k]}</span>}
    </label>
  )

  // live example (Rs. 10,000 bill)
  const bill = 10000
  const ex = (m) => Math.floor((bill / Math.max(1, Number(form.rupees_per_point))) * m)

  return (
    <form onSubmit={save} className="mx-auto max-w-3xl space-y-5 pb-24">
      <div>
        <h1 className="text-xl font-semibold text-slate-800">Loyalty Settings</h1>
        <p className="text-sm text-slate-500">Points earn / redeem rules, tiers, bonuses.</p>
      </div>

      <Card icon={Gift} title="Loyalty program">
        <Toggle checked={form.program_enabled} onChange={setBool('program_enabled')}
          label="Loyalty program eka on" hint="Off karoth aluth points earn wenne na." />
      </Card>

      <Card icon={Coins} title="Earning points">
        <div className="grid gap-4 sm:grid-cols-3">
          <Num k="rupees_per_point" label="Rs. keeyak ekata point 1k" prefix="Rs." hint="e.g. 100 = Rs.100 ta point 1" />
          <Num k="silver_multiplier" label="Silver multiplier" suffix="x" step="0.05" />
          <Num k="gold_multiplier" label="Gold multiplier" suffix="x" step="0.05" />
        </div>
        <div className="rounded-xl bg-indigo-50 p-3 text-sm text-indigo-900">
          <b>{rs(bill)}</b> bill ekakata: Bronze <b>{ex(1)}</b> · Silver <b>{ex(Number(form.silver_multiplier) || 1)}</b> · Gold <b>{ex(Number(form.gold_multiplier) || 1)}</b> points
        </div>
      </Card>

      <Card icon={Coins} title="Redeeming points">
        <div className="grid gap-4 sm:grid-cols-2">
          <Num k="point_value" label="Point 1k wala value eka" prefix="Rs." step="0.01" hint="e.g. 1 = point 1 ta Rs. 1" />
          <Num k="min_redeem_points" label="Minimum redeem points" suffix="points" />
          <Num k="max_redeem_percent" label="Bill eke max redeem %" suffix="%" hint="Bill eke kiyadha prathishathayak points walin gewanna puluwanda" />
          <Num k="points_expiry_months" label="Points expiry" suffix="months" hint="0 = kisiwita expire wenne na" />
        </div>
        <div className="rounded-xl bg-indigo-50 p-3 text-sm text-indigo-900">
          <b>{Number(form.min_redeem_points).toLocaleString()}</b> points = <b>{rs(Number(form.min_redeem_points) * Number(form.point_value))}</b> (minimum redeem)
        </div>
      </Card>

      <Card icon={Medal} title="Tiers (lifetime points)">
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm"><div className="font-semibold text-amber-800">Bronze</div><div className="text-xs text-amber-700">0 - {Math.max(0, Number(form.silver_min_points) - 1).toLocaleString()} points</div></div>
          <Num k="silver_min_points" label="Silver patan ganna points" suffix="points" />
          <Num k="gold_min_points" label="Gold patan ganna points" suffix="points" />
        </div>
      </Card>

      <Card icon={PartyPopper} title="Bonus points">
        <div className="grid gap-4 sm:grid-cols-2">
          <Num k="welcome_points" label="Welcome bonus (aluth member)" suffix="points" />
          <Num k="birthday_points" label="Birthday bonus" suffix="points" />
        </div>
      </Card>

      <Card icon={MessageSquare} title="Messages">
        <Toggle checked={form.birthday_sms_enabled} onChange={setBool('birthday_sms_enabled')}
          label="Birthday SMS / WhatsApp auto yawanna" hint="Hama udeema 8:00 ta, adha birthday thiyena customers ta." />
      </Card>

      {/* sticky save bar */}
      <div className="fixed bottom-0 left-0 right-0 z-30 border-t border-slate-200 bg-white/95 px-6 py-3 backdrop-blur">
        <div className="mx-auto flex max-w-3xl items-center gap-3">
          <div className="flex-1 text-sm">
            {errors.form && <span className="flex items-center gap-1.5 text-red-600"><AlertCircle size={16} /> {errors.form}</span>}
            {saved && !dirty && <span className="flex items-center gap-1.5 text-emerald-600"><CheckCircle2 size={16} /> Save una.</span>}
            {dirty && <span className="text-amber-600">Save nokala wenas kama thiyenawa.</span>}
          </div>
          <button disabled={!dirty || state === 'saving'}
            className="flex items-center gap-2 rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50">
            <Save size={16} /> {state === 'saving' ? 'Saving...' : 'Save settings'}
          </button>
        </div>
      </div>
    </form>
  )
}