import { useEffect, useMemo, useState } from 'react'
import toast from 'react-hot-toast'
import BookingItem from '../components/BookingItem'
import ReasonDialog from '../components/ReasonDialog'
import EmptyState from '../components/EmptyState'
import { getMyBookings, cancelBooking } from '../services/bookingService'
import getErrorMessage from '../utils/getErrorMessage'

const FILTERS = [
  { key: 'all', label: 'All' },
  { key: 'pending', label: 'Pending' },
  { key: 'confirmed', label: 'Confirmed' },
  { key: 'completed', label: 'Completed' },
  { key: 'cancelled', label: 'Cancelled' },
  { key: 'rejected', label: 'Rejected' },
]

export default function MyBookings() {
  const [bookings, setBookings] = useState(null)
  const [error, setError] = useState('')
  const [filter, setFilter] = useState('all')
  const [toCancel, setToCancel] = useState(null)
  const [cancelling, setCancelling] = useState(false)

  useEffect(() => {
    getMyBookings()
      .then((res) => setBookings(res.bookings))
      .catch((err) => setError(getErrorMessage(err)))
  }, [])

  // How many bookings are in each tab
  const counts = useMemo(() => {
    const result = { all: bookings?.length ?? 0 }
    FILTERS.slice(1).forEach(({ key }) => {
      result[key] = bookings?.filter((b) => b.status === key).length ?? 0
    })
    return result
  }, [bookings])

  const shown = useMemo(
    () => bookings?.filter((b) => filter === 'all' || b.status === filter) ?? [],
    [bookings, filter]
  )

  const confirmCancel = async (reason) => {
    setCancelling(true)
    try {
      const res = await cancelBooking(toCancel._id, reason)
      setBookings((list) => list.map((b) => (b._id === toCancel._id ? res.booking : b)))
      toast.success('Booking cancelled')
      setToCancel(null)
    } catch (err) {
      toast.error(getErrorMessage(err))
    } finally {
      setCancelling(false)
    }
  }

  const chip = (active) =>
    `whitespace-nowrap rounded-full px-4 py-1.5 text-sm font-medium transition ${
      active ? 'bg-velvet text-white' : 'bg-surface hover:bg-tint'
    }`

  return (
    <div className="container-page py-10">
      <h1 className="font-display text-4xl font-bold">My bookings</h1>
      <p className="mt-2 text-ink/70">Follow your requests and stays here.</p>

      {error ? (
        <div className="mt-8">
          <EmptyState title="Could not load your bookings" text={error} />
        </div>
      ) : !bookings ? (
        <div className="mt-8 h-32 animate-pulse rounded-2xl bg-ink/10" />
      ) : bookings.length === 0 ? (
        <div className="mt-8">
          <EmptyState
            title="No bookings yet"
            text="When you book a space, it will show up here."
            actionLabel="Explore spaces"
            actionTo="/explore"
          />
        </div>
      ) : (
        <>
          <div className="mt-6 flex gap-2 overflow-x-auto pb-1">
            {FILTERS.map(({ key, label }) => (
              <button key={key} onClick={() => setFilter(key)} className={chip(filter === key)}>
                {label} ({counts[key]})
              </button>
            ))}
          </div>

          <div className="mt-6 space-y-4">
            {shown.length === 0 && <p className="text-sm text-ink/60">No bookings in this tab.</p>}

            {shown.map((booking) => (
              <BookingItem key={booking._id} booking={booking} role="customer">
                {booking.canCancel && (
                  <button
                    onClick={() => setToCancel(booking)}
                    className="btn-outline !border-red-500 !px-3 !py-1 !text-red-500 hover:!bg-red-500 hover:!text-white"
                  >
                    Cancel
                  </button>
                )}
              </BookingItem>
            ))}
          </div>
        </>
      )}

      <ReasonDialog
        open={!!toCancel}
        title="Cancel this booking?"
        text={
          toCancel?.status === 'confirmed'
            ? 'The owner will see that you cancelled.'
            : 'Your request will be withdrawn.'
        }
        confirmLabel="Cancel booking"
        loading={cancelling}
        onConfirm={confirmCancel}
        onCancel={() => setToCancel(null)}
      />
    </div>
  )
}