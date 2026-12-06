import { useEffect, useMemo, useState } from 'react'
import toast from 'react-hot-toast'
import BookingItem from '../components/BookingItem'
import AcceptDialog from '../components/AcceptDialog'
import ReasonDialog from '../components/ReasonDialog'
import EmptyState from '../components/EmptyState'
import { useAuth } from '../context/AuthContext'
import {
  getOwnerBookings, acceptBooking, rejectBooking, cancelBooking,
} from '../services/bookingService'
import getErrorMessage from '../utils/getErrorMessage'

const FILTERS = [
  { key: 'all', label: 'All' },
  { key: 'pending', label: 'Pending' },
  { key: 'confirmed', label: 'Confirmed' },
  { key: 'completed', label: 'Completed' },
  { key: 'cancelled', label: 'Cancelled' },
  { key: 'rejected', label: 'Rejected' },
]

export default function OwnerBookings() {
  const { user } = useAuth()
  const [bookings, setBookings] = useState(null)
  const [error, setError] = useState('')
  const [filter, setFilter] = useState('all')
  const [action, setAction] = useState(null) // { type: 'accept' | 'reject' | 'cancel', booking }
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    getOwnerBookings()
      .then((res) => {
        setBookings(res.bookings)
        // Start on the requests that are waiting for an answer
        if (res.bookings.some((b) => b.status === 'pending')) setFilter('pending')
      })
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

  const replaceBooking = (updated) =>
    setBookings((list) => list.map((b) => (b._id === updated._id ? updated : b)))

  const accept = async (contact) => {
    try {
      const res = await acceptBooking(action.booking._id, contact)
      replaceBooking(res.booking)
      toast.success('Booking confirmed')
      setAction(null)
    } catch (err) {
      toast.error(getErrorMessage(err))
    }
  }

  // Reject and cancel both ask for an optional reason
  const confirmWithReason = async (reason) => {
    setBusy(true)
    try {
      const run = action.type === 'reject' ? rejectBooking : cancelBooking
      const res = await run(action.booking._id, reason)
      replaceBooking(res.booking)
      toast.success(action.type === 'reject' ? 'Request rejected' : 'Booking cancelled')
      setAction(null)
    } catch (err) {
      toast.error(getErrorMessage(err))
    } finally {
      setBusy(false)
    }
  }

  const chip = (active) =>
    `whitespace-nowrap rounded-full px-4 py-1.5 text-sm font-medium transition ${
      active ? 'bg-velvet text-white' : 'bg-surface hover:bg-tint'
    }`

  const askingForReason = action && action.type !== 'accept'

  return (
    <div className="container-page py-10">
      <h1 className="font-display text-4xl font-bold">Booking requests</h1>
      <p className="mt-2 text-ink/70">Answer requests and manage the stays for your spaces.</p>

      {error ? (
        <div className="mt-8">
          <EmptyState title="Could not load your bookings" text={error} />
        </div>
      ) : !bookings ? (
        <div className="mt-8 h-32 animate-pulse rounded-2xl bg-ink/10" />
      ) : bookings.length === 0 ? (
        <div className="mt-8">
          <EmptyState
            title="No booking requests yet"
            text="When a guest requests one of your spaces, it will show up here."
            actionLabel="Go to dashboard"
            actionTo="/owner/dashboard"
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
              <BookingItem key={booking._id} booking={booking} role="owner">
                {booking.status === 'pending' && (
                  <>
                    <button
                      onClick={() => setAction({ type: 'accept', booking })}
                      className="btn-primary !px-4 !py-1"
                    >
                      Accept
                    </button>
                    <button
                      onClick={() => setAction({ type: 'reject', booking })}
                      className="btn-outline !border-red-500 !px-3 !py-1 !text-red-500 hover:!bg-red-500 hover:!text-white"
                    >
                      Reject
                    </button>
                  </>
                )}

                {booking.canCancel && (
                  <button
                    onClick={() => setAction({ type: 'cancel', booking })}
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

      <AcceptDialog
        booking={action?.type === 'accept' ? action.booking : null}
        owner={user}
        onSubmit={accept}
        onClose={() => setAction(null)}
      />

      <ReasonDialog
        open={!!askingForReason}
        title={action?.type === 'reject' ? 'Reject this request?' : 'Cancel this booking?'}
        text={
          action?.type === 'reject'
            ? 'The guest will see that the request was rejected.'
            : 'The guest will see that you cancelled.'
        }
        confirmLabel={action?.type === 'reject' ? 'Reject request' : 'Cancel booking'}
        loading={busy}
        onConfirm={confirmWithReason}
        onCancel={() => setAction(null)}
      />
    </div>
  )
}