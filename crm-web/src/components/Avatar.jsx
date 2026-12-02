const colors = ['bg-blue-500', 'bg-emerald-500', 'bg-orange-500', 'bg-purple-500', 'bg-rose-500', 'bg-cyan-600']

export default function Avatar({ name = '', size = 36 }) {
  const initials = name.split(' ').map((w) => w[0]).slice(0, 2).join('').toUpperCase()
  const color = colors[(name.charCodeAt(0) || 0) % colors.length]
  return (
    <div style={{ width: size, height: size }}
      className={`${color} text-white rounded-full grid place-items-center text-xs font-bold shrink-0`}>
      {initials}
    </div>
  )
}