import { useState } from 'react'
import { Palette, Languages, RotateCcw, Check } from 'lucide-react'
import { PRESETS, DEFAULT_COLOR, applyTheme, loadTheme, saveTheme } from '../theme'
import { LANGS, useLang } from '../i18n'

export default function GeneralSettingsPage() {
  const { lang, setLang, t } = useLang()
  const [color, setColor] = useState(loadTheme())

  const pick = (hex) => {
    setColor(hex)
    applyTheme(hex)
    saveTheme(hex)
  }

  return (
    <div className="mx-auto max-w-2xl space-y-5">
      <div>
        <h1 className="text-xl font-semibold text-slate-800">{t('General')}</h1>
      </div>

      {/* theme color */}
      <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
          <Palette size={18} className="text-indigo-600" />
          <h2 className="font-semibold text-slate-800">{t('Theme color')}</h2>
        </div>
        <p className="text-sm text-slate-500">{t('Pick a color. All buttons and highlights change.')}</p>

        <div className="flex flex-wrap gap-3">
          {PRESETS.map((p) => (
            <button key={p.hex} onClick={() => pick(p.hex)} title={p.name}
              className="relative h-10 w-10 rounded-full ring-offset-2 transition hover:scale-110"
              style={{ background: p.hex, boxShadow: color.toLowerCase() === p.hex ? `0 0 0 2px #fff, 0 0 0 4px ${p.hex}` : undefined }}>
              {color.toLowerCase() === p.hex && <Check size={18} className="absolute inset-0 m-auto text-white" />}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <label className="flex items-center gap-2 text-sm font-medium text-slate-600">
            {t('Custom color')}
            <input type="color" value={color} onChange={(e) => pick(e.target.value)}
              className="h-10 w-14 cursor-pointer rounded-lg border border-slate-300 bg-white p-1" />
          </label>
          <span className="rounded bg-slate-100 px-2 py-1 font-mono text-xs text-slate-600">{color.toUpperCase()}</span>
          <button onClick={() => pick(DEFAULT_COLOR)}
            className="ml-auto flex items-center gap-1.5 text-sm text-slate-500 hover:text-slate-800">
            <RotateCcw size={14} /> {t('Reset to default')}
          </button>
        </div>

        <div className="rounded-xl bg-slate-50 p-4">
          <div className="mb-2 text-xs font-medium text-slate-500">{t('Preview')}</div>
          <div className="flex flex-wrap items-center gap-3">
            <button className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700">{t('Primary button')}</button>
            <button className="rounded-lg border border-indigo-600 px-4 py-2 text-sm font-semibold text-indigo-600 hover:bg-indigo-50">{t('Outline button')}</button>
            <span className="rounded-full bg-indigo-100 px-3 py-1 text-xs font-medium text-indigo-700">Badge</span>
          </div>
        </div>
      </div>

      {/* language */}
      <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
          <Languages size={18} className="text-indigo-600" />
          <h2 className="font-semibold text-slate-800">{t('Language')}</h2>
        </div>
        <p className="text-sm text-slate-500">{t('Choose the language of the system.')}</p>
        <div className="flex gap-3">
          {LANGS.map((l) => (
            <button key={l.code} onClick={() => setLang(l.code)}
              className={`rounded-xl border px-5 py-3 text-sm font-medium transition ${lang === l.code ? 'border-indigo-600 bg-indigo-50 text-indigo-700' : 'border-slate-200 text-slate-600 hover:bg-slate-50'}`}>
              {l.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}