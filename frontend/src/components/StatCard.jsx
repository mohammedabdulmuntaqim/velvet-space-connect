import { Link } from 'react-router-dom'

// A number with a label. With "to" the whole card is a link.
export default function StatCard({ label, value, note, highlight = false, to }) {
  const body = (
    <>
      <p className="text-3xl font-bold text-velvet">{value}</p>
      <p className="text-sm text-ink/70">{label}</p>
      {note && <p className="mt-1 text-xs text-ink/50">{note}</p>}
    </>
  )

  const classes = `block rounded-2xl bg-surface p-5 shadow-md ${highlight ? 'ring-2 ring-velvet' : ''}`

  return to ? (
    <Link to={to} className={`${classes} transition hover:-translate-y-0.5`}>{body}</Link>
  ) : (
    <div className={classes}>{body}</div>
  )
}