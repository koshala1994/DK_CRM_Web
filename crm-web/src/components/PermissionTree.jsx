import { useEffect, useRef, useState } from 'react'
import { ChevronRight, ChevronDown } from 'lucide-react'

const leaves = (n) => (n.children ? n.children.flatMap(leaves) : [n.key])

function Node({ node, selected, onChange, level = 0 }) {
  const [open, setOpen] = useState(level < 1)
  const ref = useRef(null)

  const ls = leaves(node)
  const count = ls.filter((k) => selected.includes(k)).length
  const all = count === ls.length
  const some = count > 0 && !all

  useEffect(() => { if (ref.current) ref.current.indeterminate = some }, [some])

  const toggle = () =>
    onChange(all ? selected.filter((k) => !ls.includes(k)) : [...new Set([...selected, ...ls])])

  return (
    <div style={{ marginLeft: level * 20 }}>
      <div className="flex items-center gap-2 py-1.5">
        {node.children ? (
          <button type="button" onClick={() => setOpen(!open)} className="text-slate-500">
            {open ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
          </button>
        ) : <span className="w-4" />}
        <input ref={ref} type="checkbox" checked={all} onChange={toggle} className="w-4 h-4 accent-blue-600" />
        <span className={node.children ? 'font-semibold' : 'text-slate-700'}>{node.label}</span>
        {node.children && <span className="text-xs text-slate-400">({count}/{ls.length})</span>}
      </div>
      {node.children && open &&
        node.children.map((c) => (
          <Node key={c.key} node={c} selected={selected} onChange={onChange} level={level + 1} />
        ))}
    </div>
  )
}

export default function PermissionTree({ tree, selected, onChange }) {
  const allKeys = tree.flatMap(leaves)
  return (
    <div>
      <div className="flex gap-3 mb-3 text-sm">
        <button type="button" onClick={() => onChange(allKeys)} className="text-blue-600">Select all</button>
        <button type="button" onClick={() => onChange([])} className="text-red-600">Clear all</button>
      </div>
      {tree.map((n) => <Node key={n.key} node={n} selected={selected} onChange={onChange} />)}
    </div>
  )
}