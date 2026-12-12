import { createContext, useCallback, useContext, useState } from 'react'

const si = {
  // menu
  'Dashboard': 'උපකරණ පුවරුව',
  'Customers': 'ගනුදෙනුකරුවන්',
  'All Customers': 'සියලු ගනුදෙනුකරුවන්',
  'Loyalty Customers': 'ලෝයල්ටි ගනුදෙනුකරුවන්',
  'Add Customer': 'ගනුදෙනුකරුවෙකු එක් කරන්න',
  'Customer Groups': 'ගනුදෙනුකරු කණ්ඩායම්',
  'Sales': 'විකුණුම්',
  'Leads': 'අපේක්ෂිත ගනුදෙනුකරුවන්',
  'Loyalty': 'ලෝයල්ටි',
  'Point Management': 'ලකුණු කළමනාකරණය',
  'Loyalty Settings': 'ලෝයල්ටි සැකසුම්',
  'Reports': 'වාර්තා',
  'Settings': 'සැකසුම්',
  'General': 'පොදු',
  'Company Details': 'ආයතන විස්තර',
  'Users': 'පරිශීලකයින්',
  'Roles & Permissions': 'භූමිකා සහ අවසර',
  // general settings
  'Theme color': 'තේමා වර්ණය',
  'Pick a color. All buttons and highlights change.': 'වර්ණයක් තෝරන්න. සියලු බොත්තම් සහ උද්දීපන වෙනස් වේ.',
  'Custom color': 'කැමති වර්ණය',
  'Reset to default': 'මුල් වර්ණයට',
  'Preview': 'පෙරදසුන',
  'Language': 'භාෂාව',
  'Choose the language of the system.': 'පද්ධතියේ භාෂාව තෝරන්න.',
  'Primary button': 'ප්‍රධාන බොත්තම',
  'Outline button': 'රාමු බොත්තම',
  // company / locations
  'Company name': 'ආයතනයේ නම',
  'Contact no': 'සම්බන්ධතා අංකය',
  'Location': 'ස්ථානය',
  'Address': 'ලිපිනය',
  'Save': 'සුරකින්න',
  'Locations (branches)': 'ස්ථාන (ශාඛා)',
  // sales
  'Total Sales': 'මුළු විකුණුම්',
  'Invoices': 'ඉන්වොයිස්',
  'Points Earned': 'උපයාගත් ලකුණු',
  'Points Redeemed': 'භාවිතා කළ ලකුණු',
  'Sales by location': 'ස්ථාන අනුව විකුණුම්',
  'Points earned': 'උපයාගත් ලකුණු',
  'Points redeemed': 'භාවිතා කළ ලකුණු',
  'Recent sales': 'මෑත විකුණුම්',
  // support chat
  'Support': 'සහාය',
  'New request': 'නව ඉල්ලීම',
  'My requests': 'මගේ ඉල්ලීම්',
  'Message or Voice': 'පණිවිඩය හෝ හඬ',
  'Send to Support': 'සහායට යවන්න',
  // general
  'Logout': 'ඉවත් වන්න',
  'Change photo': 'ඡායාරූපය වෙනස් කරන්න',
}

const DICTS = { en: {}, si }
export const LANGS = [
  { code: 'en', label: 'English' },
  { code: 'si', label: 'සිංහල' },
]

const Ctx = createContext({ lang: 'en', setLang: () => {}, t: (s) => s })

export function LanguageProvider({ children }) {
  const [lang, setLangState] = useState(() => {
    try { return localStorage.getItem('crm_lang') || 'en' } catch { return 'en' }
  })

  const setLang = (l) => {
    setLangState(l)
    try { localStorage.setItem('crm_lang', l) } catch { /* ignore */ }
    document.documentElement.lang = l
  }

  const t = useCallback((s) => DICTS[lang]?.[s] ?? s, [lang])

  return <Ctx.Provider value={{ lang, setLang, t }}>{children}</Ctx.Provider>
}

export const useLang = () => useContext(Ctx)