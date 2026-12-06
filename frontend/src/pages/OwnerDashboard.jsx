import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Plus, Pencil, Eye, EyeOff, Trash2, ExternalLink } from 'lucide-react'
import toast from 'react-hot-toast'
import StatusBadge from '../components/StatusBadge'
import BookingStatusBadge from '../components/BookingStatusBadge'
import ConfirmDialog from '../components/ConfirmDialog'
import EmptyState from '../components/EmptyState'
import { useAuth } from '../context/AuthContext'
import {
  getMyProperties, setPropertyActive, deleteProperty,
} from '../services/propertyService'
import { getOwnerBookings, getOwnerStats } from '../services/bookingService'
import { STATUS } from '../utils/bookingStatus'
import { formatPrice, formatDate, categoryLabel } from '../utils/format'
import getErrorMessage from '../utils/getErrorMessage'
import { imgUrl } from '../utils/image'

const BAR_ORDER = ['pending', 'confirmed', 'completed', 'cancelled', 'rejected']

// A simple bar chart made with plain CSS (no chart library needed)
function StatusBars({ counts }) {
  const max = Math.max(1, ...BAR_ORDER.map((key) => counts[key]))

  return (
    <div className="space-y-3">
      {BAR_ORDER.map((key) => (
        <div key={key}>
          <div className="mb-1 flex justify-between text-sm">
            <span>{STATUS[key].label}</span>
            <span className="font-medium">{counts[key]}</span>
          </div>
          <div className="h-2.5 overflow-hidden rounded-full bg-ink/10">
            <div
              className="h-full rounded-full bg-velvet transition-all"
              style={{ width: `${(counts[key] / max) * 100}%` }}
            />
          </div>
        </div>
      ))}
    </div>
  )
}

export default function OwnerDashboard() {
  const { user } = useAuth()
  const [properties, setProperties] = useState([])
  const [stats, setStats] = useState(null) // { counts, estimatedValue }
  const [recent, setRecent] = useState([])
  const [loading, setLoading] = useState(true)
  const [toDelete, setToDelete] = useState(null)
  const [deleting, setDeleting] = useState(false)

  useEffect(() => {
    Promise.all([getMyProperties(), getOwnerStats(), getOwnerBookings()])
      .then(([propertyRes, statsRes, bookingRes]) => {
        setProperties(propertyRes.properties)
        setStats(statsRes)
        setRecent(bookingRes.bookings.slice(0, 5))
      })
      .catch((error) => toast.error(getErrorMessage(error)))
      .finally(() => setLoading(false))
  }, [])

  const toggleActive = async (property) => {
    try {
      const res = await setPropertyActive(property._id, !property.isActive)
      setProperties((list) => list.map((p) => (p._id === property._id ? res.property : p)))
      toast.success(res.message)
    } catch (error) {
      toast.error(getErrorMessage(error))
    }
  }

  const confirmDelete = async () => {
    setDeleting(true)
    try {
      await deleteProperty(toDelete._id)
      setProperties((list) => list.filter((p) => p._id !== toDelete._id))
      toast.success('Property deleted')
      setToDelete(null)
    } catch (error) {
      toast.error(getErrorMessage(error)) // for example: it has upcoming confirmed bookings
    } finally {
      setDeleting(false)
    }
  }

  const counts = stats?.counts
  const live = properties.filter((p) => p.status === 'approved' && p.isActive).length
  const awaitingApproval = properties.filter((p) => p.status === 'pending').length
  const rejectedListings = properties.filter((p) => p.status === 'rejected').length

  const cards = [
    { label: 'Pending requests', value: counts?.pending, highlight: counts?.pending > 0 },
    { label: 'Confirmed bookings', value: counts?.confirmed },
    { label: 'Completed stays', value: counts?.completed },
  ]

  return (
    <div className="container-page py-10">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold">Owner dashboard</h1>
          <p className="text-ink/70">Welcome, {user.name.split(' ')[0]}. Manage your listings and bookings here.</p>
        </div>
        <div className="flex gap-3">
          <Link to="/owner/bookings" className="btn-outline">Booking requests</Link>
          <Link to="/owner/properties/new" className="btn-primary">
            <Plus size={18} /> Add property
          </Link>
        </div>
      </div>

      {/* Booking numbers */}
      <div className="mt-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
        {cards.map((card) => (
          <div
            key={card.label}
            className={`rounded-2xl bg-surface p-5 shadow-md ${card.highlight ? 'ring-2 ring-velvet' : ''}`}
          >
            <p className="text-3xl font-bold text-velvet">{loading || !counts ? '-' : card.value}</p>
            <p className="text-sm text-ink/70">{card.label}</p>
          </div>
        ))}

        <div className="rounded-2xl bg-surface p-5 shadow-md">
          <p className="text-3xl font-bold text-velvet">
            {loading || !stats ? '-' : formatPrice(stats.estimatedValue)}
          </p>
          <p className="text-sm text-ink/70">Estimated booking value</p>
          <p className="mt-1 text-xs text-ink/50">An estimate of agreed rent, not money received.</p>
        </div>
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-3">
        <section className="rounded-2xl bg-surface p-5 shadow-md">
          <h2 className="mb-4 font-display text-xl font-bold">Bookings by status</h2>
          {loading || !counts ? (
            <div className="h-40 animate-pulse rounded-xl bg-ink/10" />
          ) : (
            <StatusBars counts={counts} />
          )}
        </section>

        <section className="lg:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-display text-xl font-bold">Recent bookings</h2>
            <Link to="/owner/bookings" className="text-sm font-semibold text-velvet hover:underline">
              View all →
            </Link>
          </div>

          {loading ? (
            <div className="h-40 animate-pulse rounded-2xl bg-ink/10" />
          ) : recent.length === 0 ? (
            <p className="rounded-2xl bg-surface p-5 text-sm text-ink/60 shadow-md">No booking requests yet.</p>
          ) : (
            <div className="overflow-x-auto rounded-2xl bg-surface shadow-md">
              <table className="w-full min-w-[640px] text-left text-sm">
                <thead className="border-b border-ink/10 text-ink/60">
                  <tr>
                    <th className="px-4 py-3 font-medium">Guest</th>
                    <th className="px-4 py-3 font-medium">Property</th>
                    <th className="px-4 py-3 font-medium">Dates</th>
                    <th className="px-4 py-3 font-medium">Status</th>
                    <th className="px-4 py-3 font-medium">Total</th>
                    <th className="px-4 py-3" />
                  </tr>
                </thead>
                <tbody>
                  {recent.map((b) => (
                    <tr key={b._id} className="border-b border-ink/5 last:border-0">
                      <td className="px-4 py-3">{b.customerContact?.name}</td>
                      <td className="px-4 py-3">{b.propertyTitle}</td>
                      <td className="whitespace-nowrap px-4 py-3">
                        {formatDate(b.checkIn)} to {formatDate(b.checkOut)}
                      </td>
                      <td className="px-4 py-3"><BookingStatusBadge status={b.status} /></td>
                      <td className="px-4 py-3">{formatPrice(b.totalAmount)}</td>
                      <td className="px-4 py-3">
                        <Link to={`/bookings/${b._id}`} className="font-medium text-velvet hover:underline">
                          View
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>

      {/* Listings */}
      <h2 className="mb-1 mt-12 font-display text-2xl font-bold">My properties</h2>
      <p className="mb-4 text-sm text-ink/60">
        {loading
          ? 'Loading...'
          : `${properties.length} listings · ${live} live · ${awaitingApproval} pending approval · ${rejectedListings} rejected`}
      </p>

      {loading ? (
        <div className="h-32 animate-pulse rounded-2xl bg-ink/10" />
      ) : properties.length === 0 ? (
        <EmptyState
          title="No properties yet"
          text="Add your first space. It will go live after it is approved."
          actionLabel="Add your first property"
          actionTo="/owner/properties/new"
        />
      ) : (
        <div className="space-y-4">
          {properties.map((p) => (
            <div key={p._id} className="flex flex-col gap-4 rounded-2xl bg-surface p-4 shadow-md sm:flex-row">
              <img src={imgUrl(p.images[0]?.url, 480)} alt={p.title} className="h-32 w-full rounded-xl object-cover sm:w-48" />
              <div className="flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="font-semibold">{p.title}</h3>
                  <StatusBadge property={p} />
                </div>
                <p className="mt-1 text-sm text-ink/60">
                  {categoryLabel(p.category)} · {p.city} · {formatPrice(p.price)} / {p.pricingPeriod}
                </p>
                <p className="text-sm text-ink/60">
                  {p.views} views · {p.bookingCount} confirmed {p.bookingCount === 1 ? 'booking' : 'bookings'}
                </p>
                {p.status === 'rejected' && (
                  <p className="mt-2 text-sm text-red-500">Reason: {p.rejectionReason}</p>
                )}

                <div className="mt-3 flex flex-wrap gap-2 text-sm">
                  {p.status === 'approved' && p.isActive && (
                    <Link to={`/property/${p._id}`} className="btn-outline !px-3 !py-1">
                      <ExternalLink size={14} /> View
                    </Link>
                  )}
                  <Link to={`/owner/properties/${p._id}/edit`} className="btn-outline !px-3 !py-1">
                    <Pencil size={14} /> Edit
                  </Link>
                  <button onClick={() => toggleActive(p)} className="btn-outline !px-3 !py-1">
                    {p.isActive ? <><EyeOff size={14} /> Hide</> : <><Eye size={14} /> Show</>}
                  </button>
                  <button onClick={() => setToDelete(p)} className="btn-outline !border-red-500 !px-3 !py-1 !text-red-500 hover:!bg-red-500 hover:!text-white">
                    <Trash2 size={14} /> Delete
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <ConfirmDialog
        open={!!toDelete}
        title="Delete this property?"
        text={`"${toDelete?.title}" and its photos will be removed permanently.`}
        loading={deleting}
        onConfirm={confirmDelete}
        onCancel={() => setToDelete(null)}
      />
    </div>
  )
}