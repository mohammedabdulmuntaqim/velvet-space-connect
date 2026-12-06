import { Link } from 'react-router-dom'
import { Flame } from 'lucide-react'
import { CATEGORIES } from '../utils/constants'

export default function CategoryBar() {
  const items = [
    { label: 'Trending', icon: Flame, to: '/trending' },
    ...CATEGORIES.map((c) => ({ label: c.label, icon: c.icon, to: `/category/${c.key}` })),
  ]

  return (
    <section className="container-page relative z-10 -mt-8">
      <div className="flex gap-3 overflow-x-auto rounded-2xl bg-surface p-4 shadow-lg">
        {items.map(({ label, icon: Icon, to }) => (
          <Link
            key={to}
            to={to}
            className="group flex min-w-[96px] flex-col items-center gap-2 rounded-xl px-3 py-3 text-center transition hover:bg-tint"
          >
            <Icon size={26} className="text-velvet transition group-hover:scale-110" />
            <span className="text-xs font-semibold text-ink">{label}</span>
          </Link>
        ))}
      </div>
    </section>
  )
}