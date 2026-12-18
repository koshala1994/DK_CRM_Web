import { useEffect, useRef, useState } from 'react'
import {
  MessageCircle, X, Mic, Square, Trash2, Send, Star, CheckCircle2, Clock,
  Building2, MapPin, Phone, Headphones, AlertCircle, ChevronRight, MessagesSquare,
} from 'lucide-react'
import api from '../api'

// ---------- helpers ----------
const fmt = (s) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`
const MAX_SECONDS = 120
const POLL_MS = 10000
const CHAT_POLL_MS = 5000

const STATUS_LABEL = { open: 'Open', in_progress: 'In progress', resolved: 'Resolved' }
const jobNo = (j) => `#J-${j.remote_ref || j.id}`
const statusOf = (j) => (j.status === 'resolved' && j.rating ? 'closed' : j.status)

const input = (err) =>
  `w-full rounded-lg border px-3 py-2 text-sm outline-none transition focus:ring-2 focus:ring-indigo-500/30 ${err ? 'border-red-400' : 'border-slate-300 focus:border-indigo-500'}`

// ---------- voice recorder hook ----------
function useRecorder(max = MAX_SECONDS) {
  const [recording, setRecording] = useState(false)
  const [seconds, setSeconds] = useState(0)
  const [audio, setAudio] = useState(null)   // { url, blob }
  const [error, setError] = useState('')
  const recRef = useRef(null)
  const chunks = useRef([])
  const timer = useRef(null)
  const count = useRef(0)

  function stop(discard = false) {
    clearInterval(timer.current)
    const rec = recRef.current
    if (rec && rec.state !== 'inactive') { rec._discard = discard; rec.stop() }
    recRef.current = null
    setRecording(false)
  }

  async function start() {
    setError('')
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') {
      setError('Me browser eke voice record karanna bae.')
      return
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      const rec = new MediaRecorder(stream)
      chunks.current = []
      rec.ondataavailable = (e) => e.data.size && chunks.current.push(e.data)
      rec.onstop = () => {
        stream.getTracks().forEach((t) => t.stop())
        if (rec._discard) return
        const blob = new Blob(chunks.current, { type: rec.mimeType || 'audio/webm' })
        setAudio({ blob, url: URL.createObjectURL(blob) })
      }
      rec.start()
      recRef.current = rec
      count.current = 0
      setSeconds(0)
      setRecording(true)
      timer.current = setInterval(() => {
        count.current += 1
        setSeconds(count.current)
        if (count.current >= max) stop()
      }, 1000)
    } catch {
      setError('Microphone permission denied. Browser settings walin allow karanna.')
    }
  }

  function remove() {
    if (audio) URL.revokeObjectURL(audio.url)
    setAudio(null)
    setSeconds(0)
  }

  useEffect(() => () => stop(true), []) // eslint-disable-line

  return { recording, seconds, audio, error, start, stop, remove }
}

// ---------- chat thread (job ekak walata) ----------
function ChatThread({ ticket, onStatus }) {
  const closed = ticket.status === 'resolved'
  const [msgs, setMsgs] = useState([])
  const [text, setText] = useState('')
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState('')
  const [loaded, setLoaded] = useState(false)
  const rec = useRecorder()
  const boxRef = useRef(null)
  const lastId = useRef(0)

  const merge = (incoming) => {
    if (!incoming.length) return
    lastId.current = Math.max(lastId.current, ...incoming.map((m) => m.id))
    setMsgs((prev) => {
      const ids = new Set(prev.map((m) => m.id))
      return [...prev, ...incoming.filter((m) => !ids.has(m.id))]
    })
  }

  const poll = () =>
    api.get(`/support/tickets/${ticket.id}/messages`, { params: { after: lastId.current } })
      .then(({ data }) => {
        merge(data.messages || [])
        if (data.status && onStatus) onStatus(ticket.id, data.status)   // finish unama 5s ekakin dakkanna
        setLoaded(true)
      })
      .catch(() => setLoaded(true))

  useEffect(() => {
    poll()
    const t = setInterval(poll, CHAT_POLL_MS)
    return () => clearInterval(t)
  }, [ticket.id]) // eslint-disable-line

  useEffect(() => {
    const el = boxRef.current
    if (el) el.scrollTop = el.scrollHeight
  }, [msgs.length])

  const send = async (e) => {
    e.preventDefault()
    if (busy || rec.recording || (!text.trim() && !rec.audio)) return
    const fd = new FormData()
    if (text.trim()) fd.append('message', text.trim())
    if (rec.audio) fd.append('audio', rec.audio.blob, 'voice.webm')   // Content-Type manually danna epa

    setBusy(true); setErr('')
    try {
      const { data } = await api.post(`/support/tickets/${ticket.id}/messages`, fd)
      merge([data])
      setText('')
      rec.remove()
    } catch (ex) {
      setErr(ex.response?.data?.message || 'Yawanna bari una.')
    }
    setBusy(false)
  }

  return (
    <div className="flex h-full flex-col">
      <div ref={boxRef} className="flex-1 space-y-2 overflow-y-auto bg-slate-50 p-3">
        {!loaded && <div className="animate-pulse text-center text-xs text-slate-400">Load wenawa...</div>}
        {loaded && msgs.length === 0 && <div className="py-8 text-center text-xs text-slate-400">Thama messages nehe.</div>}

        {msgs.map((m) => (
          <div key={m.id} className={`flex ${m.from === 'me' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[85%] rounded-2xl px-3 py-2 text-sm ${m.from === 'me' ? 'rounded-br-sm bg-indigo-600 text-white' : 'rounded-bl-sm bg-white text-slate-700 shadow-sm'}`}>
              {m.from !== 'me' && <div className="mb-0.5 text-[10px] font-semibold uppercase tracking-wide text-indigo-500">Support</div>}
              {m.body && <div className="whitespace-pre-wrap break-words">{m.body}</div>}
              {m.audio_url && <audio src={m.audio_url} controls className="mt-1 h-8 w-52 max-w-full" />}
              <div className={`mt-1 text-[10px] ${m.from === 'me' ? 'text-white/70' : 'text-slate-400'}`}>
                {new Date(m.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </div>
            </div>
          </div>
        ))}
      </div>

      {closed ? (
        <div className="border-t border-slate-200 bg-white p-3 text-center text-xs text-slate-500">
          Me job eka close karala. Aluth awulak nam aluth request ekak yawanna.
        </div>
      ) : (
        <form onSubmit={send} className="space-y-2 border-t border-slate-200 bg-white p-2">
          {(rec.recording || rec.audio || rec.error) && (
            <div className="rounded-lg border border-dashed border-slate-300 p-2">
              {rec.recording && (
                <div className="flex items-center gap-2 text-sm text-slate-700">
                  <span className="relative flex h-3 w-3"><span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-red-400 opacity-75" /><span className="relative inline-flex h-3 w-3 rounded-full bg-red-500" /></span>
                  Recording... {fmt(rec.seconds)} / {fmt(MAX_SECONDS)}
                </div>
              )}
              {rec.audio && !rec.recording && (
                <div className="flex items-center gap-2">
                  <audio src={rec.audio.url} controls className="h-8 min-w-0 flex-1" />
                  <button type="button" onClick={rec.remove} className="rounded p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-500"><Trash2 size={15} /></button>
                </div>
              )}
              {rec.error && <div className="text-xs text-red-500">{rec.error}</div>}
            </div>
          )}
          {err && <div className="text-xs text-red-500">{err}</div>}

          <div className="flex items-end gap-2">
            {rec.recording ? (
              <button type="button" onClick={() => rec.stop()} title="Stop"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-red-500 text-white hover:bg-red-600"><Square size={14} /></button>
            ) : (
              <button type="button" onClick={rec.start} disabled={!!rec.audio} title="Voice"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-slate-300 text-indigo-600 hover:bg-indigo-50 disabled:opacity-40"><Mic size={18} /></button>
            )}
            <textarea value={text} onChange={(e) => setText(e.target.value)} rows={1} placeholder="Message ekak liyanna..."
              onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) send(e) }}
              className={input(false) + ' max-h-24 min-h-[40px] flex-1 resize-none'} />
            <button disabled={busy || rec.recording || (!text.trim() && !rec.audio)} title="Send"
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-indigo-600 text-white hover:bg-indigo-700 disabled:opacity-50">
              <Send size={16} />
            </button>
          </div>
        </form>
      )}
    </div>
  )
}

// ---------- main ----------
export default function SupportChat() {
  const [open, setOpen] = useState(false)
  const [tab, setTab] = useState('new')                 // 'new' | 'jobs' | 'chat'
  const [jobs, setJobs] = useState([])
  const [chatId, setChatId] = useState(null)
  const [form, setForm] = useState({ message: '' })
  const [profile, setProfile] = useState(null)
  const [profileState, setProfileState] = useState('idle')
  const [locationId, setLocationId] = useState('')
  const [errors, setErrors] = useState({})
  const [sent, setSent] = useState(null)
  const [busy, setBusy] = useState(false)

  const rec = useRecorder()

  // feedback
  const [fb, setFb] = useState({ rating: 0, comment: '' })
  const [fbErr, setFbErr] = useState('')
  const [fbBusy, setFbBusy] = useState(false)

  const pendingFeedback = jobs.find((j) => j.status === 'resolved' && !j.rating)
  const selectedLoc = profile?.locations?.find((l) => String(l.id) === String(locationId))
  const chatJob = jobs.find((j) => j.id === chatId) || jobs.find((j) => j.status !== 'resolved') || jobs[0]

  const loadJobs = () =>
    api.get('/support/tickets').then(({ data }) => setJobs(data)).catch(() => {})

  const setJobStatus = (id, status) =>
    setJobs((js) => js.map((j) => (j.id === id && j.status !== status ? { ...j, status } : j)))

  useEffect(() => {
    loadJobs()
    const t = setInterval(loadJobs, POLL_MS)
    return () => clearInterval(t)
  }, [])

  const loadProfile = () => {
    setProfileState('loading')
    api.get('/support/profile')
      .then(({ data }) => {
        setProfile(data)
        setLocationId((prev) => prev || String(data.locations?.[0]?.id ?? ''))
        setProfileState('ok')
      })
      .catch(() => setProfileState('error'))
  }
  useEffect(() => { if (open) { loadProfile(); loadJobs() } }, [open]) // eslint-disable-line

  // job eka finish unama widget eka auto open wenawa (feedback aniwaryayi)
  useEffect(() => {
    if (pendingFeedback) { setOpen(true); setTab('jobs') }
  }, [pendingFeedback?.id]) // eslint-disable-line

  const openChat = (id) => { setChatId(id); setTab('chat') }

  // ---------- new request ----------
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }))

  const validate = () => {
    const e = {}
    if (!profile) e.profile = 'Company details load wela nehe'
    if (!selectedLoc) e.location = 'Location ekak thora ganna'
    if (!form.message.trim() && !rec.audio) e.message = 'Message ekak liyanna, nathnam voice record karanna'
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const submit = async (ev) => {
    ev.preventDefault()
    if (busy || pendingFeedback || rec.recording || !validate()) return

    const fd = new FormData()
    fd.append('location_id', selectedLoc.id)
    if (form.message.trim()) fd.append('message', form.message.trim())
    if (rec.audio) fd.append('audio', rec.audio.blob, 'voice.webm')

    setBusy(true)
    try {
      const { data } = await api.post('/support/tickets', fd)
      setJobs((j) => [data, ...j])
      setForm({ message: '' })
      rec.remove(); setErrors({})
      setSent(jobNo(data))
      setTimeout(() => setSent(null), 4000)
      setChatId(data.id)
      setTab('jobs')
    } catch (e) {
      const ae = e.response?.data?.errors
      setErrors(ae
        ? Object.fromEntries(Object.entries(ae).map(([k, v]) => [k === 'audio' || k === 'message' ? 'message' : k, v[0]]))
        : { message: e.response?.data?.message || 'Yawanna bari una. Passe nawatha try karanna.' })
    }
    setBusy(false)
  }

  const submitFeedback = async (ev) => {
    ev.preventDefault()
    if (!fb.rating) return setFbErr('Rating ekak (stars) dene one')
    if (fb.comment.trim().length < 3) return setFbErr('Feedback comment ekak liyanna')

    setFbBusy(true)
    try {
      const { data } = await api.post(`/support/tickets/${pendingFeedback.id}/feedback`, {
        rating: fb.rating, comment: fb.comment.trim(),
      })
      setJobs((js) => js.map((j) => (j.id === data.id ? data : j)))
      setFb({ rating: 0, comment: '' }); setFbErr('')
    } catch (e) {
      setFbErr(e.response?.data?.message || 'Feedback eka save wune na.')
    }
    setFbBusy(false)
  }

  const badge = {
    open: 'bg-amber-100 text-amber-700',
    in_progress: 'bg-violet-100 text-violet-700',
    resolved: 'bg-sky-100 text-sky-700',
    closed: 'bg-emerald-100 text-emerald-700',
  }
  const badgeText = (j) => (statusOf(j) === 'closed' ? 'Closed' : STATUS_LABEL[j.status] || j.status)
  const locOf = (j) => profile?.locations?.find((l) => l.id === j.location_id)

  return (
    <>
      {/* side tab */}
      <button
        onClick={() => (pendingFeedback ? setOpen(true) : setOpen((o) => !o))}
        aria-label={open ? 'Hide support chat' : 'Show support chat'}
        className={`fixed top-1/2 z-[70] flex -translate-y-1/2 flex-col items-center gap-2 rounded-l-xl bg-indigo-600 px-2.5 py-3.5 text-white shadow-lg shadow-indigo-600/40 transition-all duration-300 hover:bg-indigo-700 ${open ? 'right-[min(370px,calc(100vw-3rem))]' : 'right-0'}`}
      >
        {open ? <ChevronRight size={20} /> : <MessageCircle size={22} />}
        {!open && <span className="rotate-180 text-xs font-semibold tracking-wider [writing-mode:vertical-rl]">Support</span>}
        {!open && pendingFeedback && <span className="absolute -left-1 -top-1 h-3.5 w-3.5 rounded-full border-2 border-white bg-red-500" />}
      </button>

      {/* panel */}
      <div
        className={`fixed right-0 top-1/2 z-[70] flex h-[560px] max-h-[calc(100vh-4rem)] w-[370px] max-w-[calc(100vw-3rem)] -translate-y-1/2 flex-col overflow-hidden rounded-l-2xl border border-r-0 border-slate-200 bg-white shadow-2xl transition-[transform,visibility] duration-300 ${open ? 'visible translate-x-0' : 'invisible translate-x-full'}`}
      >
        <div className="flex items-center gap-3 bg-gradient-to-r from-indigo-600 to-violet-600 px-4 py-3 text-white">
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-white/20"><Headphones size={18} /></div>
          <div className="flex-1">
            <div className="text-sm font-semibold">DK Solution Support</div>
            <div className="text-xs text-white/80">Apita message ekak / voice ekak yawanna</div>
          </div>
          {!pendingFeedback && (
            <button onClick={() => setOpen(false)} className="rounded p-1 hover:bg-white/20"><X size={18} /></button>
          )}
        </div>

        <div className="flex border-b border-slate-200 text-sm">
          {[['new', 'New request'], ['jobs', `Requests (${jobs.length})`], ['chat', 'Chat']].map(([k, label]) => (
            <button key={k} onClick={() => setTab(k)}
              className={`flex-1 py-2.5 font-medium transition ${tab === k ? 'border-b-2 border-indigo-600 text-indigo-600' : 'text-slate-500 hover:text-slate-700'}`}>
              {label}
            </button>
          ))}
        </div>

        <div className="relative min-h-0 flex-1 overflow-hidden">
          {/* ---------- MANDATORY FEEDBACK (blocking) ---------- */}
          {pendingFeedback && (
            <div className="absolute inset-0 z-10 flex flex-col justify-center bg-white/95 p-5 backdrop-blur-sm">
              <form onSubmit={submitFeedback} className="space-y-3 rounded-xl border border-indigo-200 bg-indigo-50/70 p-4">
                <div className="flex items-center gap-2 text-indigo-900">
                  <CheckCircle2 size={18} /> <b>{jobNo(pendingFeedback)} finish una</b>
                </div>
                <div className="text-sm text-indigo-900">
                  Aluth deyak karanna kalin feedback ekak denna <span className="text-red-500">*</span>
                </div>
                <div className="flex gap-1">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <button type="button" key={n} onClick={() => setFb((f) => ({ ...f, rating: n }))}>
                      <Star size={28} className={n <= fb.rating ? 'fill-amber-400 text-amber-400' : 'text-slate-300'} />
                    </button>
                  ))}
                </div>
                <textarea value={fb.comment} onChange={(e) => setFb((f) => ({ ...f, comment: e.target.value }))}
                  rows={3} placeholder="Service eka kohomada?" className={input(false) + ' resize-none bg-white'} />
                {fbErr && <div className="text-xs text-red-500">{fbErr}</div>}
                <button disabled={fbBusy} className="w-full rounded-lg bg-indigo-600 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60">
                  {fbBusy ? 'Saving...' : 'Submit feedback'}
                </button>
              </form>
            </div>
          )}

          {/* ---------- NEW REQUEST ---------- */}
          {tab === 'new' && (
            <form onSubmit={submit} className="flex h-full flex-col">
              <div className="flex flex-1 flex-col gap-3 overflow-y-auto p-4">
                {pendingFeedback && (
                  <div className="flex gap-2 rounded-lg border border-amber-300 bg-amber-50 p-3 text-xs text-amber-800">
                    <AlertCircle size={16} className="mt-0.5 shrink-0" />
                    <span><b>{jobNo(pendingFeedback)}</b> ekata feedback ekak dunnama witharai aluth request ekak yawanna puluwan.</span>
                  </div>
                )}

                <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
                  {profileState === 'loading' && !profile && <div className="animate-pulse text-xs text-slate-400">Company details load wenawa...</div>}
                  {profileState === 'error' && (
                    <div className="flex items-center justify-between text-xs text-red-500">
                      Company details load wuna na. (Settings eke add karala thiyenawada?)
                      <button type="button" onClick={loadProfile} className="underline">Retry</button>
                    </div>
                  )}
                  {profile && (
                    <div className="space-y-2 text-sm text-slate-700">
                      <div className="flex items-center gap-2"><Building2 size={14} className="text-slate-400" /><span className="font-medium">{profile.company}</span></div>
                      <div className="flex items-center gap-2"><Phone size={14} className="text-slate-400" />{profile.contact}</div>
                      <div>
                        <div className="mb-1 flex items-center gap-1.5 text-xs font-medium text-slate-600"><MapPin size={13} /> Location</div>
                        {profile.locations.length === 0 ? (
                          <div className="text-xs text-red-500">Settings eke locations add karala nehe.</div>
                        ) : (
                          <>
                            <select value={locationId} onChange={(e) => setLocationId(e.target.value)} className={input(errors.location)}>
                              {profile.locations.map((l) => <option key={l.id} value={l.id}>{l.name}</option>)}
                            </select>
                            <div className="mt-1 text-xs text-slate-500">{selectedLoc?.address}</div>
                          </>
                        )}
                        {errors.location && <span className="text-xs text-red-500">{errors.location}</span>}
                      </div>
                    </div>
                  )}
                </div>

                <div className="flex min-h-[170px] flex-1 flex-col">
                  <span className="mb-1 block text-xs font-medium text-slate-600">Message or Voice</span>
                  <textarea value={form.message} onChange={set('message')} placeholder="Oyage awula meke liyanna..."
                    className={input(errors.message) + ' min-h-[140px] flex-1 resize-none'} />
                  {errors.message && <span className="mt-1 text-xs text-red-500">{errors.message}</span>}
                </div>
              </div>

              <div className="space-y-2 border-t border-slate-200 bg-white p-3">
                {(rec.recording || rec.audio || rec.error) && (
                  <div className="rounded-lg border border-dashed border-slate-300 p-2">
                    {rec.recording && (
                      <div className="flex items-center gap-3">
                        <span className="relative flex h-3 w-3"><span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-red-400 opacity-75" /><span className="relative inline-flex h-3 w-3 rounded-full bg-red-500" /></span>
                        <span className="flex-1 text-sm tabular-nums text-slate-700">Recording... {fmt(rec.seconds)} / {fmt(MAX_SECONDS)}</span>
                      </div>
                    )}
                    {rec.audio && !rec.recording && (
                      <div className="flex items-center gap-2">
                        <audio src={rec.audio.url} controls className="h-9 min-w-0 flex-1" />
                        <button type="button" onClick={rec.remove} className="rounded p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-500" title="Delete"><Trash2 size={16} /></button>
                      </div>
                    )}
                    {rec.error && <div className="text-xs text-red-500">{rec.error}</div>}
                  </div>
                )}

                <div className="flex items-center gap-2">
                  {rec.recording ? (
                    <button type="button" onClick={() => rec.stop()} title="Stop"
                      className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-red-500 text-white hover:bg-red-600"><Square size={16} /></button>
                  ) : (
                    <button type="button" onClick={rec.start} disabled={!!rec.audio} title="Voice record karanna"
                      className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-slate-300 text-indigo-600 hover:bg-indigo-50 disabled:cursor-not-allowed disabled:opacity-40"><Mic size={20} /></button>
                  )}
                  <button type="submit" disabled={busy || !!pendingFeedback || rec.recording || profileState !== 'ok' || !selectedLoc}
                    className="flex h-11 flex-1 items-center justify-center gap-2 rounded-xl bg-indigo-600 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50">
                    <Send size={16} /> {busy ? 'Sending...' : 'Send to Support'}
                  </button>
                </div>
              </div>
            </form>
          )}

          {/* ---------- MY REQUESTS ---------- */}
          {tab === 'jobs' && (
            <div className="h-full space-y-3 overflow-y-auto p-4">
              {sent && (
                <div className="flex items-center gap-2 rounded-lg bg-emerald-50 p-3 text-sm text-emerald-700">
                  <CheckCircle2 size={16} /> <b>{sent}</b> yawwa. Support team eka reply karanawa.
                </div>
              )}

              {jobs.length === 0 && <div className="py-12 text-center text-sm text-slate-400">Thama request ekak nehe.</div>}

              {jobs.map((j) => {
                const loc = locOf(j)
                return (
                  <div key={j.id} className="rounded-xl border border-slate-200 p-3">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-semibold text-slate-800">{jobNo(j)}</span>
                      <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${badge[statusOf(j)] || badge.open}`}>{badgeText(j)}</span>
                    </div>
                    <div className="mt-1 text-xs text-slate-500">{[profile?.company, loc?.name, profile?.contact].filter(Boolean).join(' · ')}</div>
                    {loc?.address && <div className="text-xs text-slate-400">{loc.address}</div>}
                    {j.message && <p className="mt-2 line-clamp-3 rounded-lg bg-slate-50 p-2 text-sm text-slate-700">{j.message}</p>}
                    {j.has_audio && <div className="mt-2 flex items-center gap-1.5 text-xs text-slate-500"><Mic size={13} /> Voice message yawwa</div>}

                    <div className="mt-2 flex items-center justify-between">
                      <span className="flex items-center gap-1 text-xs text-slate-400"><Clock size={12} /> {new Date(j.created_at).toLocaleString()}</span>
                      <button onClick={() => openChat(j.id)}
                        className="flex items-center gap-1 rounded-lg border border-indigo-200 px-2.5 py-1 text-xs font-medium text-indigo-600 hover:bg-indigo-50">
                        <MessagesSquare size={13} /> Open chat
                      </button>
                    </div>

                    {j.rating && (
                      <div className="mt-3 rounded-lg bg-emerald-50 p-2 text-xs text-emerald-800">
                        <div className="flex gap-0.5">{[1, 2, 3, 4, 5].map((n) => (
                          <Star key={n} size={13} className={n <= j.rating ? 'fill-amber-400 text-amber-400' : 'text-slate-300'} />
                        ))}</div>
                        {j.feedback && <div className="mt-1">{j.feedback}</div>}
                      </div>
                    )}
                  </div>
                )
              })}
            </div>
          )}

          {/* ---------- CHAT ---------- */}
          {tab === 'chat' && (
            jobs.length === 0 ? (
              <div className="flex h-full flex-col items-center justify-center gap-2 p-6 text-center text-sm text-slate-400">
                <MessagesSquare size={28} />
                Chat karanna request ekak thiyenna ona.
                <button onClick={() => setTab('new')} className="text-indigo-600 underline">New request ekak yawanna</button>
              </div>
            ) : (
              <div className="flex h-full flex-col">
                <div className="shrink-0 border-b border-slate-200 bg-white p-2">
                  <select value={chatJob?.id ?? ''} onChange={(e) => setChatId(Number(e.target.value))} className={input(false)}>
                    {jobs.map((j) => (
                      <option key={j.id} value={j.id}>
                        {jobNo(j)} · {locOf(j)?.name || 'Request'} · {badgeText(j)}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="min-h-0 flex-1">
                  {chatJob && <ChatThread key={chatJob.id} ticket={chatJob} onStatus={setJobStatus} />}
                </div>
              </div>
            )
          )}
        </div>
      </div>
    </>
  )
}