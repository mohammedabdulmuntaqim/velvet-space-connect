import { Link } from 'react-router-dom'
import BookingStatusBadge from './BookingStatusBadge'
import { formatPrice, formatDate } from '../utils/format'
import { imgUrl } from '../utils/image'

// role is "customer" or "owner". "children" are extra buttons, like Cancel.
export default function BookingItem({ booking, role, children }) {
  return (
    <div className="flex flex-col gap-4 rounded-2xl bg-surface p-4 shadow-md sm:flex-row">
      {booking.propertyImage ? (
        <img
          src={imgUrl(booking.propertyImage, 480)}
          alt={booking.propertyTitle}
          className="h-32 w-full rounded-xl object-cover sm:w-48"
        />
      ) : (
        <div className="h-32 w-full rounded-xl bg-ink/10 sm:w-48" />
      )}

      <div className="flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <h3 className="font-semibold">{booking.propertyTitle}</h3>
          <BookingStatusBadge status={booking.status} />
        </div>

        <p className="mt-1 text-sm text-ink/60">
          {booking.propertyCity} · Ref {booking.reference}
        </p>
        <p className="mt-1 text-sm">
          {formatDate(booking.checkIn)} to {formatDate(booking.checkOut)} · {booking.guests}{' '}
          {booking.guests === 1 ? 'guest' : 'guests'}
        </p>
        {role === 'owner' && (
          <p className="mt-1 text-sm text-ink/70">Guest: {booking.customerContact?.name}</p>
        )}
        <p className="mt-1 text-sm">
          Estimated total <strong>{formatPrice(booking.totalAmount)}</strong>
        </p>

        <div className="mt-3 flex flex-wrap gap-2 text-sm">
          <Link to={`/bookings/${booking._id}`} className="btn-outline !px-3 !py-1">
            View details
          </Link>
          {children}
        </div>
      </div>
    </div>
  )
}