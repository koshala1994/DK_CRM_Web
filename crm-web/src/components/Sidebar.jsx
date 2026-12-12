import { useState } from 'react'
import { NavLink } from 'react-router-dom'
import { ChevronDown } from 'lucide-react'
import { MENU } from '../menu'
import { useAuth } from '../auth/AuthContext'
import { useLang } from '../i18n'

export default function Sidebar() {
  const { can } = useAuth()
  const { t } = useLang()
  const [open, setOpen] = useState({})

  const items = MENU
    .map((m) => (m.children ? { ...m, children: m.children.filter((c) => can(c.perm)) } : m))
    .filter((m) => (m.children ? m.children.length > 0 : can(m.perm)))

  return (
    <aside className="w-64 min-h-screen bg-brand-dark text-white flex flex-col">
      <div className="p-6 text-3xl font-extrabold">DK <span className="text-yellow-400 text-base">Solution</span></div>
      <nav className="flex-1 px-3 space-y-1">
        {items.map((m) =>
          m.children ? (
            <div key={m.label}>
              <button
                onClick={() => setOpen((o) => ({ ...o, [m.label]: !o[m.label] }))}
                className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-white/10"
              >
                <m.icon size={18} /> <span className="flex-1 text-left">{t(m.label)}</span>
                <ChevronDown size={16} className={open[m.label] ? 'rotate-180' : ''} />
              </button>
              {open[m.label] && (
                <div className="ml-6 mt-1 space-y-1 border-l border-white/20 pl-3">
                  {m.children.map((c) => (
                    <NavLink key={c.path} to={c.path}
                      className={({ isActive }) => `block px-3 py-2 rounded-md text-sm ${isActive ? 'bg-blue-600' : 'hover:bg-white/10'}`}>
                      {t(c.label)}
                    </NavLink>
                  ))}
                </div>
              )}
            </div>
          ) : (
            <NavLink key={m.path} to={m.path}
              className={({ isActive }) => `flex items-center gap-3 px-3 py-2.5 rounded-lg ${isActive ? 'bg-blue-600' : 'hover:bg-white/10'}`}>
              <m.icon size={18} /> {t(m.label)}
            </NavLink>
          )
        )}
      </nav>
      <div className="m-4 p-4 rounded-xl bg-white/10 text-center">
        <div className="text-yellow-400 text-2xl">👑</div>
        <div className="font-semibold text-sm mt-1">{t('Grow Your Business with DK Solution')}</div>
        <button className="mt-3 bg-blue-600 text-xs px-4 py-1.5 rounded-md">{t('Contact Us')} →</button>
      </div>
      <div className="text-center text-[11px] text-white/60 pb-4">
        © 2025 DK Solution. {t('All rights reserved.')}<br />v1.0.0
      </div>
    </aside>
  )
}