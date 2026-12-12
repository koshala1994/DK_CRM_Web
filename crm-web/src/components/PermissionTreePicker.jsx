import { useMemo, useState } from 'react'
import { ChevronDown, ChevronRight } from 'lucide-react'

const pretty = (s) => String(s).replace(/[._]/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())

const SKIP_KEYS = ['label', 'title', 'icon', 'description']
const CONTAINER_KEYS = ['children', 'items', 'actions', 'permissions']
const ID_KEYS = ['permission', 'key', 'name', 'value', 'id', 'slug']

// config/permission_tree.php eke shape eka auto detect karanawa. Tree eke nathi permissions "Other" ekata.
export function buildTree(raw, all) {
  const set = new Set(all)
  const used = new Set()
  const pick = (...c) => c.find((x) => typeof x === 'string' && set.has(x))
  const leaf = (name, label) => { used.add(name); return { name, label } }
  const join = (path, k) => (path.length ? `${path.join('.')}.${k}` : null)
  const last = (path, k) => (path.length ? `${path[path.length - 1]}.${k}` : null)

  const walk = (node, path, fallback) => {
    if (node == null) return null

    if (typeof node === 'string') {
      const p = pick(node, join(path, node), last(path, node))
      return p ? leaf(p, pretty(node.split('.').pop())) : null
    }
    if (typeof node !== 'object') return null

    if (Array.isArray(node)) {
      const children = node.map((n) => walk(n, path)).filter(Boolean)
      return children.length ? { label: fallback, children } : null
    }

    const label = node.label || node.title || (typeof node.name === 'string' && !set.has(node.name) ? node.name : null) || fallback
    const base = typeof node.key === 'string' && !set.has(node.key) ? [...path, node.key] : path

    const own = pick(
      node.permission, node.name, node.key, node.value, node.id, node.slug,
      ...ID_KEYS.map((k) => (typeof node[k] === 'string' ? join(path, node[k]) : null)),
      ...ID_KEYS.map((k) => (typeof node[k] === 'string' ? last(path, node[k]) : null)),
    )

    const kids = []
    for (const [k, v] of Object.entries(node)) {
      if (SKIP_KEYS.includes(k)) continue
      const childPath = CONTAINER_KEYS.includes(k) ? base : [...base, k]
      if (v && typeof v === 'object') {
        const c = walk(v, childPath, pretty(k))
        if (c) kids.push(c)
      } else if (typeof v === 'string' && !ID_KEYS.includes(k) && !CONTAINER_KEYS.includes(k)) {
        const p = pick(join(base, k), last(base, k), k)
        if (p) kids.push(leaf(p, v))
      }
    }

    if (own && kids.length === 0) return leaf(own, label)
    if (own) kids.unshift(leaf(own, label))
    return kids.length ? { label, children: kids } : null
  }

  const top = walk(raw, [], 'Permissions')
  let roots = top ? (top.children ? top.children : [top]) : []
  roots = roots.map((r) => (r.children ? r : { label: r.label, children: [r] }))

  const rest = all.filter((p) => !used.has(p))
  if (rest.length) {
    const g = {}
    rest.forEach((p) => { const k = p.split('.')[0]; (g[k] = g[k] || []).push(leaf(p, pretty(p.split('.').slice(1).join('.') || p))) })
    roots.push({ label: 'Other', children: Object.entries(g).map(([k, c]) => ({ label: pretty(k), children: c })) })
  }
  return roots
}

const names = (n) => (n.children ? n.children.flatMap(names) : [n.name])

function TreeNode({ node, selected, setMany, depth = 0 }) {
  const [open, setOpen] = useState(false)

  if (!node.children) {
    return (
      <label className="flex cursor-pointer items-center gap-2 rounded px-2 py-1 text-sm text-slate-700 hover:bg-slate-50">
        <input type="checkbox" checked={selected.has(node.name)}
          onChange={() => setMany([node.name], !selected.has(node.name))} className="h-4 w-4 accent-indigo-600" />
        <span className="flex-1">{node.label}</span>
      </label>
    )
  }

  const all = names(node)
  const on = all.filter((p) => selected.has(p)).length

  return (
    <div className={depth === 0 ? 'rounded-lg border border-slate-100' : ''}>
      <div className={`flex items-center gap-2 px-3 py-2 ${depth === 0 ? 'bg-slate-50' : ''}`} style={{ paddingLeft: 12 + depth * 14 }}>
        <button type="button" onClick={() => setOpen((o) => !o)} className="text-slate-400">
          {open ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
        </button>
        <input type="checkbox" checked={on === all.length}
          ref={(el) => { if (el) el.indeterminate = on > 0 && on < all.length }}
          onChange={() => setMany(all, on !== all.length)} className="h-4 w-4 accent-indigo-600" />
        <span className="flex-1 text-sm font-medium text-slate-700">{node.label}</span>
        <span className="text-xs text-slate-400">{on}/{all.length}</span>
      </div>
      {open && (
        <div className="space-y-0.5 pb-1" style={{ paddingLeft: depth === 0 ? 24 : 0 }}>
          {node.children.map((c, i) => <TreeNode key={i} node={c} selected={selected} setMany={setMany} depth={depth + 1} />)}
        </div>
      )}
    </div>
  )
}

export default function PermissionTreePicker({ tree, all, value, onChange }) {
  const roots = useMemo(() => buildTree(tree, all), [tree, all])
  const selected = new Set(value)
  const setMany = (list, on) => {
    const s = new Set(value)
    list.forEach((p) => (on ? s.add(p) : s.delete(p)))
    onChange([...s])
  }
  return (
    <div className="max-h-80 space-y-1 overflow-y-auto rounded-xl border border-slate-200 p-2">
      {roots.map((n, i) => <TreeNode key={i} node={n} selected={selected} setMany={setMany} />)}
    </div>
  )
}