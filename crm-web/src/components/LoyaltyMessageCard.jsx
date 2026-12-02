import { useEffect, useState } from 'react'
import { Megaphone, Info, Send, Eye, MessageSquare, Settings2, X, Trash2, Pencil } from 'lucide-react'
import api from '../api'
import { Can } from '../auth/Guards'

const PLACEHOLDERS = ['{first_name}', '{name}', '{points}']
const audienceLabel = { all: 'All loyalty customers', birthday_today: 'Birthday today', group: 'Customer group' }

const sample = (t) =>
  t.replaceAll('{first_name}', 'Koshala').replaceAll('{name}', 'Koshala Perera').replaceAll('{points}', '1250')

const empty = { id: null, name: '', body: '', type: 'general', audience: 'all', is_active: true }

export default function LoyaltyMessageCard({ groups = [], onSent }) {
  const [templates, setTemplates] = useState([])
  const [tplId, setTplId] = useState('')
  const [body, setBody] = useState('')
  const [audience, setAudience] = useState('all')
  const [groupId, setGroupId] = useState('')
  const [channel, setChannel] = useState('sms')
  const [count, setCount] = useState(0)
  const [preview, setPreview] = useState(false)
  const [info, setInfo] = useState(null)
  const [manage, setManage] = useState(false)

  const loadTemplates = async (selectId) => {
    const { data } = await api.get('/loyalty/templates')
    setTemplates(data)
    const t = data.find((x) => x.id === selectId) ?? data[0]
    if (t) pick(t, data)
  }

  const pick = (t) => { setTplId(t.id); setBody(t.body); setAudience(t.audience) }

  useEffect(() => { loadTemplates() }, [])

  useEffect(() => {
    api.get('/loyalty/audience-count', { params: { audience, group_id: groupId || undefined } })
      .then((r) => setCount(r.data.count)).catch(() => setCount(0))
  }, [audience, groupId])

  const send = async () => {
    setInfo(null)
    try {
      const { data } = await api.post('/loyalty/message/send', {
        template_id: tplId || null, body, channel, audience, group_id: groupId || null,
      })
      setInfo({ ok: true, text: data.message })
      onSent?.()
    } catch (e) {
      setInfo({ ok: false, text: e.response?.data?.message || 'Error' })
    }
  }

  return (
    <>
      <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="px-5 py-3 flex items-center justify-between bg-[#0a2a6e] text-white">
          <div className="flex items-center gap-2 font-semibold text-lg">
            <Megaphone size={20} className="text-yellow-400" /> Loyalty Message
          </div>
          <Can perm="loyalty.templates.manage">
            <button onClick={() => setManage(true)} className="text-xs bg-white/15 hover:bg-white/25 px-2.5 py-1 rounded flex items-center gap-1">
              <Settings2 size={14} /> Templates
            </button>
          </Can>
        </div>

        <div className="p-4 space-y-3">
          <div className="bg-blue-50 text-blue-900 text-sm rounded-lg p-3 flex gap-2">
            <Info size={18} className="text-blue-600 shrink-0 mt-0.5" />
            Send special loyalty messages to your customers and keep them engaged!
          </div>

          <label className="block text-sm font-semibold">Message Template :
            <select value={tplId} onChange={(e) => pick(templates.find((t) => t.id === Number(e.target.value)))}
              className="border rounded-lg px-3 py-2.5 w-full mt-1 font-normal">
              {templates.map((t) => <option key={t.id} value={t.id}>{t.type === 'birthday' ? '🎁 ' : ''}{t.name}</option>)}
            </select>
          </label>

          <label className="block text-sm font-semibold">Send To :
            <select value={audience} onChange={(e) => setAudience(e.target.value)}
              className="border rounded-lg px-3 py-2.5 w-full mt-1 font-normal">
              {Object.entries(audienceLabel).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
            </select>
          </label>

          {audience === 'group' && (
            <select value={groupId} onChange={(e) => setGroupId(e.target.value)} className="border rounded-lg px-3 py-2.5 w-full">
              <option value="">Select group</option>
              {groups.map((g) => <option key={g.id} value={g.id}>{g.name}</option>)}
            </select>
          )}
          <div className="text-xs text-slate-600">Recipients: <b>{count}</b> customer(s)</div>

          <label className="block text-sm font-semibold">Message Text :
            <textarea rows={5} value={body} onChange={(e) => setBody(e.target.value)} maxLength={640}
              className="border rounded-lg px-3 py-2 w-full mt-1 font-normal" />
          </label>

          <div className="flex gap-2 flex-wrap">
            {PLACEHOLDERS.map((p) => (
              <button key={p} type="button" onClick={() => setBody(body + p)}
                className="text-xs bg-slate-100 hover:bg-slate-200 rounded px-2 py-1 font-mono">{p}</button>
            ))}
          </div>

          <div className="flex justify-between items-center text-xs text-slate-600">
            <span className="flex items-center gap-1"><MessageSquare size={14} /> {body.length}</span>
            <select value={channel} onChange={(e) => setChannel(e.target.value)} className="text-green-700 font-semibold bg-transparent">
              <option value="sms">SMS</option>
              <option value="whatsapp">WhatsApp</option>
            </select>
          </div>

          {preview && <div className="bg-slate-100 rounded-xl p-3 text-sm whitespace-pre-line border">{sample(body)}</div>}
          {info && <p className={`text-sm ${info.ok ? 'text-green-600' : 'text-red-600'}`}>{info.text}</p>}

          <div className="grid grid-cols-2 gap-3">
            <button onClick={send} type="button"
              className="bg-blue-600 hover:bg-blue-700 text-white py-2.5 rounded-lg font-semibold flex items-center justify-center gap-2">
              <Send size={16} /> Send Message
            </button>
            <button onClick={() => setPreview(!preview)} type="button"
              className="border-2 border-blue-600 text-blue-600 py-2.5 rounded-lg font-semibold flex items-center justify-center gap-2">
              <Eye size={16} /> Preview
            </button>
          </div>
        </div>
      </div>

      {manage && <TemplateManager onClose={() => setManage(false)} onChanged={loadTemplates} />}
    </>
  )
}

function TemplateManager({ onClose, onChanged }) {
  const [list, setList] = useState([])
  const [f, setF] = useState(empty)
  const [err, setErr] = useState('')

  const load = () => api.get('/message-templates').then((r) => setList(r.data))
  useEffect(() => { load() }, [])

  const save = async (e) => {
    e.preventDefault(); setErr('')
    try {
      f.id ? await api.put(`/message-templates/${f.id}`, f) : await api.post('/message-templates', f)
      setF(empty); await load(); onChanged()
    } catch (er) { setErr(er.response?.data?.message || 'Error') }
  }

  const del = async (t) => {
    if (!confirm(`Delete "${t.name}"?`)) return
    await api.delete(`/message-templates/${t.id}`); load(); onChanged()
  }

  return (
    <div className="fixed inset-0 bg-black/40 z-50 grid place-items-center p-4">
      <div className="bg-white rounded-2xl w-full max-w-3xl max-h-[90vh] overflow-auto">
        <div className="flex justify-between items-center p-4 border-b">
          <h3 className="font-bold text-lg">Message Templates</h3>
          <button onClick={onClose}><X /></button>
        </div>

        <div className="grid grid-cols-2 gap-4 p-4">
          <div className="space-y-2">
            {list.map((t) => (
              <div key={t.id} className="border rounded-lg p-3">
                <div className="flex justify-between">
                  <b className="text-sm">{t.name} <span className="text-xs text-slate-500">({t.type})</span></b>
                  <div className="flex gap-2">
                    <button onClick={() => setF(t)} className="text-blue-600"><Pencil size={14} /></button>
                    <button onClick={() => del(t)} className="text-red-600"><Trash2 size={14} /></button>
                  </div>
                </div>
                <p className="text-xs text-slate-600 mt-1 whitespace-pre-line line-clamp-3">{t.body}</p>
              </div>
            ))}
          </div>

          <form onSubmit={save} className="space-y-3">
            <h4 className="font-semibold">{f.id ? 'Edit template' : 'New template'}</h4>
            <input required value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })}
              placeholder="Template name" className="border rounded-lg px-3 py-2 w-full" />
            <select value={f.type} onChange={(e) => setF({ ...f, type: e.target.value })} className="border rounded-lg px-3 py-2 w-full">
              <option value="general">General</option>
              <option value="birthday">Birthday (auto-send)</option>
            </select>
            <textarea required rows={6} value={f.body} onChange={(e) => setF({ ...f, body: e.target.value })}
              placeholder="🎉 Happy Birthday {first_name}!" className="border rounded-lg px-3 py-2 w-full" />
            <p className="text-xs text-slate-500">Placeholders: {'{first_name}'} {'{name}'} {'{points}'}</p>
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" checked={f.is_active} onChange={(e) => setF({ ...f, is_active: e.target.checked })} /> Active
            </label>
            {err && <p className="text-red-600 text-sm">{err}</p>}
            <div className="flex gap-2">
              <button className="bg-blue-600 text-white px-4 py-2 rounded-lg">Save</button>
              {f.id && <button type="button" onClick={() => setF(empty)} className="border px-4 py-2 rounded-lg">Cancel</button>}
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}