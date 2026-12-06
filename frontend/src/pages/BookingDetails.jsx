import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, MapPin, Navigation } from 'lucide-react'
import toast from 'react-hot-toast'
import BookingStatusBadge from '../components/BookingStatusBadge'
import ReasonDialog from '../components/ReasonDialog'
import EmptyState from '../components/EmptyState'
import { getBooking, cancelBooking } from '../services/bookingService'
import { STATUS, statusMessage } from '../utils/bookingStatus'
import { CANCELLATION_POLICIES } from '../utils/constants'
import { formatPrice, formatDate, unitText } from '../utils/format'
import getErrorMessage from '../utils/getErrorMessage'
import ContactCard from '../components/ContactCard'
import ReviewForm from '../components/ReviewForm'

function Row({ label, children }) {
  return (
    <div className="flex justify-between gap-4 py-2 text-sm">
      <span className="text-ink/60">{label}</span>
      <span className="text-right font-medium">{children}</span>
    </div>
  )
}

export default function BookingDetails() {
  const { id } = useParams()
  const [data, setData] = useState(null) // { role, booking }
  const [error, setError] = useState(null)
  const [cancelOpen, setCancelOpen] = useState(false)
  const [cancelling, setCancelling] = useState(false)

  useEffect(() => {
    let ignore = false
    setData(null)
    setError(null)

    getBooking(id)
      .then((res) => { if (!ignore) setData(res) })
      .catch((err) => { if (!ignore) setError(err) })

    return () => { ignore = true }
  }, [id])

  if (error) {
    const notFound = error.response?.status === 404
    return (
      <div className="container-page py-16">
        <EmptyState
          title={notFound ? 'Booking not found' : 'Could not load this booking'}
          text={notFound ? 'It may not exist, or it belongs to someone else.' : getErrorMessage(error)}
          actionLabel="Go home"
          actionTo="/"
        />
      </div>
    )
  }

  if (!data) {
    return (
      <div className="container-page animate-pulse py-10">
        <div className="h-8 w-1/3 rounded bg-ink/10" />
        <div className="mt-6 h-64 rounded-2xl bg-ink/10" />
      </div>
    )
  }

  const { role, booking } = data
  const policy = CANCELLATION_POLICIES.find((p) => p.value === booking.cancellationPolicy)
  const backTo = role === 'owner' ? '/owner/bookings' : '/my-bookings'

  const confirmCancel = async (reason) => {
    setCancelling(true)
    try {
      const res = await cancelBooking(booking._id, reason)
      setData({ role, booking: res.booking })
      toast.success('Booking cancelled')
      setCancelOpen(false)
    } catch (err) {
      toast.error(getErrorMessage(err))
    } finally {
      setCancelling(false)
    }
  }

  return (
    <div className="container-page max-w-3xl py-10">
      <Link to={backTo} className="inline-flex items-center gap-1 text-sm font-medium text-velvet hover:underline">
        <ArrowLeft size={16} /> {role === 'owner' ? 'Booking requests' : 'My bookings'}
      </Link>

      <div className="mt-4 flex flex-wrap items-center gap-3">
        <h1 className="font-display text-3xl font-bold">{booking.propertyTitle}</h1>
        <BookingStatusBadge status={booking.status} />
      </div>
      <p className="mt-1 text-sm text-ink/60">
        {booking.propertyCity} · Reference <strong>{booking.reference}</strong>
      </p>

      {/* One clear sentence about where this booking stands */}
      <div className={`mt-6 rounded-2xl p-4 text-sm font-medium ${STATUS[booking.status]?.style}`}>
        {statusMessage(booking, role)}
        {booking.status === 'rejected' && booking.rejectionReason && (
          <p className="mt-1 font-normal">Reason: {booking.rejectionReason}</p>
        )}
        {booking.status === 'cancelled' && booking.cancelReason && (
          <p className="mt-1 font-normal">Reason: {booking.cancelReason}</p>
        )}
      </div>

      <section className="mt-6 divide-y divide-ink/10 rounded-2xl bg-surface p-5 shadow-md">
        <Row label="Check-in">{formatDate(booking.checkIn)}</Row>
        <Row label="Check-out">{formatDate(booking.checkOut)}</Row>
        <Row label="Guests">{booking.guests}</Row>
        {role === 'owner' && <Row label="Guest">{booking.customerContact?.name}</Row>}
        <Row label="Price">
          {formatPrice(booking.unitPrice)} × {booking.units} {unitText(booking.pricingPeriod, booking.units)}
        </Row>
        <Row label="Estimated total">
          <span className="text-lg text-velvet">{formatPrice(booking.totalAmount)}</span>
        </Row>
      </section>
      <p className="mt-2 text-xs text-ink/60">
        No online payment is taken here. The total is an estimate, and payment is agreed directly between the guest and
        the owner.
      </p>

      {/* Address and directions for the guest, while the booking is Confirmed */}
      {role === 'customer' && booking.status === 'confirmed' && booking.location && (
        <section className="mt-6 rounded-2xl bg-surface p-5 shadow-md">
          <h2 className="font-display text-xl font-bold">Where to go</h2>
          <p className="mt-3 flex items-start gap-2 text-ink/80">
            <MapPin size={18} className="mt-0.5 shrink-0 text-velvet" />
            <span>
              {booking.location.address}
              <br />
              {booking.location.city}, {booking.location.state}, {booking.location.country}
            </span>
          </p>
          {booking.location.mapsLink && (
            <a
              href={booking.location.mapsLink}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-primary mt-4"
            >
              <Navigation size={18} /> Get directions
            </a>
          )}
        </section>
      )}

      {booking.status === 'confirmed' && <ContactCard booking={booking} role={role} />}

      {policy && (
        <p className="mt-6 text-sm text-ink/70">
          <strong>{policy.label} cancellation.</strong> {policy.text}
        </p>
      )}
      {/* Review: only the guest, only after a completed stay, only once */}
      {role === 'customer' && booking.status === 'completed' && (
        booking.reviewed ? (
          <p className="mt-6 rounded-2xl bg-tint p-4 text-sm">Thank you for reviewing this stay.</p>
        ) : (
          <ReviewForm
            bookingId={booking._id}
            onDone={() => setData({ role, booking: { ...booking, reviewed: true } })}
          />
        )
      )}
      {/* Cancel */}
      {booking.canCancel && (
        <div className="mt-6">
          {booking.freeCancelUntil && (
            <p className="mb-2 text-sm text-ink/70">
              Free cancellation until {formatDate(booking.freeCancelUntil)}.
            </p>
          )}
          <button
            onClick={() => setCancelOpen(true)}
            className="btn-outline !border-red-500 !text-red-500 hover:!bg-red-500 hover:!text-white"
          >
            Cancel booking
          </button>
        </div>
      )}
      {!booking.canCancel && booking.status === 'confirmed' && booking.cancelBlockedReason && (
        <p className="mt-6 text-sm text-ink/70">{booking.cancelBlockedReason}</p>
      )}

      <ReasonDialog
        open={cancelOpen}
        title="Cancel this booking?"
        text={
          role === 'owner'
            ? 'The guest will see that you cancelled.'
            : booking.status === 'confirmed'
              ? 'The owner will see that you cancelled.'
              : 'Your request will be withdrawn.'
        }
        confirmLabel="Cancel booking"
        loading={cancelling}
        onConfirm={confirmCancel}
        onCancel={() => setCancelOpen(false)}
      />
    </div>
  )
}