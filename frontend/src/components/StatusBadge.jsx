export default function StatusBadge({ property }) {
  let label = 'Live'
  let style = 'bg-green-500/15 text-green-600'

  if (property.status === 'pending') {
    label = 'Pending approval'
    style = 'bg-amber-500/15 text-amber-600'
  } else if (property.status === 'rejected') {
    label = 'Rejected'
    style = 'bg-red-500/15 text-red-500'
  } else if (!property.isActive) {
    label = 'Hidden'
    style = 'bg-ink/10 text-ink/70'
  }

  return (
    <span className={`rounded-full px-3 py-1 text-xs font-semibold ${style}`}>{label}</span>
  )
}