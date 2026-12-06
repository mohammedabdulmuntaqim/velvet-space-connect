import { useState } from 'react'
import AdminSearch from '../components/AdminSearch'
import TableShell from '../components/TableShell'
import EmptyState from '../components/EmptyState'
import Pagination from '../components/Pagination'
import BookingStatusBadge from '../components/BookingStatusBadge'
import useAdminList from '../hooks/useAdminList'
import { getAdminBookings } from '../services/adminService'
import { formatDate, formatDay, formatPrice } from '../utils/format'

export default function AdminBookings() {
  const [status, setStatus] = useState('')
  const [q, setQ] = useState('')
  const [page, setPage] = useState(1)

  const { data, loading, error } = useAdminList(getAdminBookings, { status, q, page, limit: 10 })

  const change = (setter) => (value) => {
    setter(value)
    setPage(1)
  }

  return (
    <div>
      <h2 className="font-display text-2xl font-bold">Bookings</h2>
      <p className="mt-1 text-sm text-ink/60">
        A read-only overview. Guest contact details are private and are not shown here.
      </p>

      <div className="mt-4 flex flex-wrap items-center gap-3">
        <select
          className="input !w-auto"
          value={status}
          onChange={(e) => change(setStatus)(e.target.value)}
          aria-label="Status"
        >
          <option value="">Any status</option>
          <option value="pending">Pending</option>
          <option value="confirmed">Confirmed</option>
          <option value="completed">Completed</option>
          <option value="cancelled">Cancelled</option>
          <option value="rejected">Rejected</option>
        </select>
        <div className="min-w-[16rem] flex-1">
          <AdminSearch placeholder="Search by reference or listing" onSearch={change(setQ)} />
        </div>
      </div>

      <div className="mt-6">
        {error ? (
          <EmptyState title="Could not load bookings" text={error} />
        ) : loading && !data ? (
          <div className="h-40 animate-pulse rounded-2xl bg-ink/10" />
        ) : data.items.length === 0 ? (
          <EmptyState title="No bookings found" text="Try another filter or search." />
        ) : (
          <>
            <p className="mb-3 text-sm text-ink/60">{data.total} bookings</p>
            <TableShell columns={['Reference', 'Listing', 'Guest / owner', 'Dates', 'Total', 'Status', 'Created']}>
              {data.items.map((b) => (
                <tr key={b._id} className="border-b border-ink/5 align-top last:border-0">
                  <td className="whitespace-nowrap px-4 py-3 font-medium">{b.reference}</td>
                  <td className="px-4 py-3">
                    <p>{b.propertyTitle}</p>
                    <p className="text-xs text-ink/60">{b.propertyCity}</p>
                  </td>
                  <td className="px-4 py-3">
                    <p>{b.customerName}</p>
                    <p className="text-xs text-ink/60">Owner: {b.ownerName}</p>
                  </td>
                  <td className="whitespace-nowrap px-4 py-3">
                    {formatDate(b.checkIn)} to {formatDate(b.checkOut)}
                    <p className="text-xs text-ink/60">
                      {b.guests} {b.guests === 1 ? 'guest' : 'guests'}
                    </p>
                  </td>
                  <td className="whitespace-nowrap px-4 py-3">{formatPrice(b.totalAmount)}</td>
                  <td className="px-4 py-3"><BookingStatusBadge status={b.status} /></td>
                  <td className="whitespace-nowrap px-4 py-3">{formatDay(b.createdAt)}</td>
                </tr>
              ))}
            </TableShell>
            <Pagination page={data.page} pages={data.pages} onChange={setPage} />
          </>
        )}
      </div>
    </div>
  )
}