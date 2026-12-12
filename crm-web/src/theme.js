import { useEffect, useState } from 'react'

const KEY = 'crm_theme'
export const DEFAULT_COLOR = '#4f46e5'

export const PRESETS = [
  { name: 'Indigo',  hex: '#4f46e5' },
  { name: 'Blue',    hex: '#2563eb' },
  { name: 'Teal',    hex: '#0d9488' },
  { name: 'Emerald', hex: '#059669' },
  { name: 'Orange',  hex: '#ea580c' },
  { name: 'Rose',    hex: '#e11d48' },
  { name: 'Purple',  hex: '#9333ea' },
  { name: 'Slate',   hex: '#334155' },
]

// Theme color ekata wenas wena accent colors (buttons, links, badges, active items)
// red / green / amber wage status colors wenas wenne na
const ACCENTS = ['indigo', 'blue', 'violet', 'purple', 'sky', 'cyan', 'teal']

// Neutral colors (sidebar, background, border, text) theme color ekakin tint wenawa
const TINT_NEUTRALS = true
const NEUTRALS = {
  slate: { 50: '#f8fafc', 100: '#f1f5f9', 200: '#e2e8f0', 300: '#cbd5e1', 400: '#94a3b8', 500: '#64748b', 600: '#475569', 700: '#334155', 800: '#1e293b', 900: '#0f172a', 950: '#020617' },
  gray:  { 50: '#f9fafb', 100: '#f3f4f6', 200: '#e5e7eb', 300: '#d1d5db', 400: '#9ca3af', 500: '#6b7280', 600: '#4b5563', 700: '#374151', 800: '#1f2937', 900: '#111827', 950: '#030712' },
}
// theme color eka kiyadha mix wenne (step eka anuwa)
const TINT = { 50: 0.05, 100: 0.06, 200: 0.08, 300: 0.10, 400: 0.12, 500: 0.14, 600: 0.18, 700: 0.22, 800: 0.26, 900: 0.30, 950: 0.34 }

const toRgb = (h) => { const n = parseInt(h.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255] }
const toHex = (r, g, b) => '#' + [r, g, b].map((v) => Math.round(v).toString(16).padStart(2, '0')).join('')
const mix = (hex, to, t) => { const a = toRgb(hex), b = toRgb(to); return toHex(...a.map((v, i) => v + (b[i] - v) * t)) }

const STEPS = {
  50: ['#ffffff', 0.92], 100: ['#ffffff', 0.84], 200: ['#ffffff', 0.70], 300: ['#ffffff', 0.52],
  400: ['#ffffff', 0.30], 500: ['#ffffff', 0.12], 600: null,
  700: ['#000000', 0.15], 800: ['#000000', 0.30], 900: ['#000000', 0.45], 950: ['#000000', 0.60],
}

export const isHex = (v) => typeof v === 'string' && /^#[0-9a-f]{6}$/i.test(v)

export function buildScale(hex) {
  const out = {}
  for (const [step, m] of Object.entries(STEPS)) out[step] = m ? mix(hex, m[0], m[1]) : hex
  return out
}

export function applyTheme(hex) {
  if (!isHex(hex)) hex = DEFAULT_COLOR
  const root = document.documentElement
  const scale = buildScale(hex)

  for (const name of ACCENTS)
    for (const [step, value] of Object.entries(scale)) root.style.setProperty(`--color-${name}-${step}`, value)

  for (const [name, steps] of Object.entries(NEUTRALS))
    for (const [step, base] of Object.entries(steps)) {
      if (TINT_NEUTRALS) root.style.setProperty(`--color-${name}-${step}`, mix(base, hex, TINT[step]))
      else root.style.removeProperty(`--color-${name}-${step}`)
    }
  root.style.setProperty('--sidebar-bg', mix(hex, '#000000', 0.62))
  window.dispatchEvent(new CustomEvent('themechange', { detail: hex }))
}

export const loadTheme = () => { try { const v = localStorage.getItem(KEY); return isHex(v) ? v : DEFAULT_COLOR } catch { return DEFAULT_COLOR } }
export const saveTheme = (hex) => { try { localStorage.setItem(KEY, hex) } catch { /* ignore */ } }

// Charts wage hex color use karana thana wenas wenna: const c = useThemeScale();  stroke={c[500]}
export function useThemeScale() {
  const [hex, setHex] = useState(loadTheme())
  useEffect(() => {
    const h = (e) => setHex(e.detail)
    window.addEventListener('themechange', h)
    return () => window.removeEventListener('themechange', h)
  }, [])
  return buildScale(hex)
}