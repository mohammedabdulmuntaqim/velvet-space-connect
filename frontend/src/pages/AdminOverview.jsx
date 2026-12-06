import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { UserPlus, House, CalendarCheck, Star } from 'lucide-react'
import StatCard from '../components/StatCard'
import TableShell from '../components/TableShell'
import EmptyState from '../components/EmptyState'
import { ColumnChart, RowBars } from '../components/Charts'
import { getAdminStats } from '../services/adminService'
import { CATEGORY_MAP } from '../utils/constants'
import { formatPrice, timeAgo } from '../utils/format'
import getErrorMessage from '../utils/getErrorMessage'

const ICONS = { user: UserPlus, listing: House, booking: CalendarCheck, review: Star }

// "2026-07" -> "Jul"
const monthLabel = (key) => {
  const [year, month] = key.split('-').map(Number)
  return new Date(Date.UTC(year, month - 1, 1)).toLocaleDateString('en-IN', {
    month: 'short',
    timeZone: 'UTC',
  })
}

export default function AdminOverview() {
  const [stats, setStats] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    getAdminStats()
      .then(setStats)
      .catch((err) => setError(getErrorMessage(err)))
  }, [])

  if (error) return <EmptyState title="Could not load the overview" text={error} />

  if (!stats) {
    return (
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="h-28 animate-pulse rounded-2xl bg-ink/10" />
        ))}
      </div>
    )
  }

  const { users, properties, bookings } = stats

  return (
    <div className="space-y-10">
      {/* Numbers */}
      <section>
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          <StatCard
            label="Pending approvals"
            value={properties.pending}
            note={properties.pending > 0 ? 'Click to review them' : 'Nothing is waiting'}
            highlight={properties.pending > 0}
            to="/admin/properties"
          />
          <StatCard label="Customers" value={users.customers} to="/admin/users" />
          <StatCard label="Owners" value={users.owners} to="/admin/users" />
          <StatCard
            label="Listings"
            value={properties.total}
            note={`${properties.approved} approved · ${properties.hidden} hidden`}
            to="/admin/properties"
          />
          <StatCard label="Bookings" value={bookings.total} to="/admin/bookings" />
          <StatCard label="Confirmed bookings" value={bookings.confirmed} />
          <StatCard label="Cancelled bookings" value={bookings.cancelled} />
          <StatCard
            label="Estimated booking value"
            value={formatPrice(stats.estimatedValue)}
            note="An estimate of agreed rent, not money received."
          />
        </div>
        <p className="mt-3 text-sm text-ink/60">
          {users.suspended} suspended {users.suspended === 1 ? 'account' : 'accounts'} · {stats.reviews}{' '}
          {stats.reviews === 1 ? 'review' : 'reviews'}
        </p>
      </section>

      {/* Charts */}
      <section className="grid gap-6 lg:grid-cols-3">
        <div className="rounded-2xl bg-surface p-5 shadow-md">
          <h2 className="mb-4 font-display text-xl font-bold">Bookings, last 6 months</h2>
          <ColumnChart data={stats.bookingsByMonth.map((m) => ({ label: monthLabel(m.month), value: m.count }))} />
        </div>

        <div className="rounded-2xl bg-surface p-5 shadow-md">
          <h2 className="mb-4 font-display text-xl font-bold">New users, last 6 months</h2>
          <ColumnChart data={stats.usersByMonth.map((m) => ({ label: monthLabel(m.month), value: m.count }))} />
        </div>

        <div className="rounded-2xl bg-surface p-5 shadow-md">
          <h2 className="mb-4 font-display text-xl font-bold">Approved listings by type</h2>
          {stats.categories.length === 0 ? (
            <p className="text-sm text-ink/60">No approved listings yet.</p>
          ) : (
            <RowBars
              data={stats.categories.map((c) => ({
                label: CATEGORY_MAP[c.category]?.label || c.category,
                value: c.count,
              }))}
            />
          )}
        </div>
      </section>

      <div className="grid gap-8 lg:grid-cols-2">
        {/* Top listings */}
        <section>
          <h2 className="mb-4 font-display text-2xl font-bold">Top listings</h2>
          {stats.topProperties.length === 0 ? (
            <p className="rounded-2xl bg-surface p-5 text-sm text-ink/60 shadow-md">Nothing to show yet.</p>
          ) : (
            <TableShell columns={['Listing', 'Views', 'Bookings', 'Rating']}>
              {stats.topProperties.map((p) => (
                <tr key={p._id} className="border-b border-ink/5 last:border-0">
                  <td className="px-4 py-3">
                    <Link to={`/property/${p._id}`} className="font-medium hover:text-velvet">
                      {p.title}
                    </Link>
                    <p className="text-xs text-ink/60">{p.city}</p>
                  </td>
                  <td className="px-4 py-3">{p.views}</td>
                  <td className="px-4 py-3">{p.bookingCount}</td>
                  <td className="px-4 py-3">{p.averageRating ? p.averageRating.toFixed(1) : '-'}</td>
                </tr>
              ))}
            </TableShell>
          )}
        </section>

        {/* Recent activity */}
        <section>
          <h2 className="mb-4 font-display text-2xl font-bold">Recent activity</h2>
          {stats.recent.length === 0 ? (
            <p className="rounded-2xl bg-surface p-5 text-sm text-ink/60 shadow-md">Nothing has happened yet.</p>
          ) : (
            <ul className="space-y-2">
              {stats.recent.map((event, i) => {
                const Icon = ICONS[event.type] || Star
                return (
                  <li key={i}>
                    <Link
                      to={event.link}
                      className="flex items-start gap-3 rounded-2xl bg-surface p-3 shadow-md transition hover:-translate-y-0.5"
                    >
                      <Icon size={18} className="mt-0.5 shrink-0 text-velvet" />
                      <span className="flex-1 text-sm">
                        {event.text}
                        <span className="block text-xs text-ink/50">{timeAgo(event.at)}</span>
                      </span>
                    </Link>
                  </li>
                )
              })}
            </ul>
          )}
        </section>
      </div>
    </div>
  )
}