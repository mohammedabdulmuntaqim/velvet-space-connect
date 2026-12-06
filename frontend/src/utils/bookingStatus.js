export const STATUS = {
  pending: { label: 'Pending', style: 'bg-amber-500/15 text-amber-600' },
  confirmed: { label: 'Confirmed', style: 'bg-green-500/15 text-green-600' },
  rejected: { label: 'Rejected', style: 'bg-red-500/15 text-red-500' },
  cancelled: { label: 'Cancelled', style: 'bg-ink/10 text-ink/70' },
  completed: { label: 'Completed', style: 'bg-velvet/15 text-velvet' },
}

const CANCELLED_BY = { customer: 'by the guest', owner: 'by the owner', system: 'automatically' }

// A clear sentence for every status, written for the person reading it
export function statusMessage(booking, role) {
  const guest = role === 'customer'

  switch (booking.status) {
    case 'pending':
      return guest
        ? 'Waiting for the owner to reply. You will see the update here.'
        : 'This guest is waiting for your reply.'
    case 'confirmed':
      return guest ? 'Your booking is confirmed.' : 'You confirmed this booking.'
    case 'rejected':
      return guest
        ? 'The owner could not accept this request. Try another property.'
        : 'You rejected this request.'
    case 'cancelled':
      return `This booking was cancelled ${CANCELLED_BY[booking.cancelledBy] || ''}`.trim() + '.'
    case 'completed':
      return 'This stay is complete.'
    default:
      return ''
  }
}