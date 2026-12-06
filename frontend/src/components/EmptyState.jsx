import { Link } from 'react-router-dom'
import { SearchX } from 'lucide-react'

export default function EmptyState({ title, text, actionLabel, actionTo }) {
  return (
    <div className="rounded-2xl bg-surface px-6 py-16 text-center shadow-md">
      <SearchX size={40} className="mx-auto text-velvet" />
      <h3 className="mt-4 font-display text-xl font-bold">{title}</h3>
      {text && <p className="mx-auto mt-2 max-w-md text-sm text-ink/70">{text}</p>}
      {actionLabel && (
        <Link to={actionTo} className="btn-primary mt-6">{actionLabel}</Link>
      )}
    </div>
  )
}