import { STATUS } from '../utils/bookingStatus'

export default function BookingStatusBadge({ status }) {
  const item = STATUS[status] || STATUS.pending

  return (
    <span className={`rounded-full px-3 py-1 text-xs font-semibold ${item.style}`}>{item.label}</span>
  )
}