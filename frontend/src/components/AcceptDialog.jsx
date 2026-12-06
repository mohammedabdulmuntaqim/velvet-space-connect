import ContactForm from './ContactForm'
import { formatPrice, formatDate } from '../utils/format'

// The owner's "Confirm your details" card. It only exists while a booking is selected,
// so the form starts fresh for every booking.
export default function AcceptDialog({ booking, owner, onSubmit, onClose }) {
  if (!booking) return null

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/50 p-4">
      <div className="my-8 w-full max-w-md rounded-2xl bg-surface p-6 shadow-xl">
        <h3 className="font-display text-xl font-bold">Confirm your details</h3>

        <div className="mt-3 rounded-xl bg-tint p-4 text-sm">
          <p className="font-semibold">{booking.customerContact?.name}</p>
          <p>
            {formatDate(booking.checkIn)} to {formatDate(booking.checkOut)} · {booking.guests}{' '}
            {booking.guests === 1 ? 'guest' : 'guests'}
          </p>
          <p>Estimated total {formatPrice(booking.totalAmount)}</p>
        </div>

        <p className="mt-4 text-xs text-ink/60">
          The guest will see these details after you confirm. You can change them for this booking.
        </p>

        <div className="mt-4">
          <ContactForm
            defaults={{ name: owner.name, phone: owner.phone, email: owner.email }}
            submitLabel="Confirm booking"
            onSubmit={onSubmit}
            onBack={onClose}
          />
        </div>
      </div>
    </div>
  )
}