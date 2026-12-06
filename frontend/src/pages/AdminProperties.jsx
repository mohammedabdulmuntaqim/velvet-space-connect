import { useState } from 'react'
import AdminSearch from '../components/AdminSearch'
import TableShell from '../components/TableShell'
import EmptyState from '../components/EmptyState'
import Pagination from '../components/Pagination'
import StatusBadge from '../components/StatusBadge'
import PropertyReviewPanel from '../components/PropertyReviewPanel'
import useAdminList from '../hooks/useAdminList'
import { getAdminProperties } from '../services/adminService'
import { formatPrice, categoryLabel, formatDay } from '../utils/format'
import { imgUrl } from '../utils/image'

const TABS = [
  { key: 'pending', label: 'Pending' },
  { key: 'approved', label: 'Approved' },
  { key: 'rejected', label: 'Rejected' },
  { key: '', label: 'All' },
]

export default function AdminProperties() {
  const [status, setStatus] = useState('pending') // the work that needs doing comes first
  const [q, setQ] = useState('')
  const [page, setPage] = useState(1)
  const [reviewId, setReviewId] = useState(null)

  const { data, loading, error, reload } = useAdminList(getAdminProperties, { status, q, page, limit: 10 })

  const changeStatus = (value) => {
    setStatus(value)
    setPage(1)
  }

  const search = (text) => {
    setQ(text)
    setPage(1)
  }

  const chip = (active) =>
    `whitespace-nowrap rounded-full px-4 py-1.5 text-sm font-medium transition ${
      active ? 'bg-velvet text-white' : 'bg-surface hover:bg-tint'
    }`

  return (
    <div>
      <h2 className="font-display text-2xl font-bold">Listings</h2>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-2 overflow-x-auto pb-1">
          {TABS.map((tab) => (
            <button key={tab.label} onClick={() => changeStatus(tab.key)} className={chip(status === tab.key)}>
              {tab.label}
            </button>
          ))}
        </div>
        <div className="min-w-[16rem] max-w-md flex-1">
          <AdminSearch placeholder="Search by title or city" onSearch={search} />
        </div>
      </div>

      <div className="mt-6">
        {error ? (
          <EmptyState title="Could not load listings" text={error} />
        ) : loading && !data ? (
          <div className="h-40 animate-pulse rounded-2xl bg-ink/10" />
        ) : data.items.length === 0 ? (
          <EmptyState
            title={status === 'pending' && !q ? 'Nothing is waiting for approval' : 'No listings found'}
            text={status === 'pending' && !q ? 'New listings will show up here.' : 'Try another tab or search.'}
          />
        ) : (
          <>
            <p className="mb-3 text-sm text-ink/60">
              {data.total} {data.total === 1 ? 'listing' : 'listings'}
              {status === 'pending' ? ' (oldest first)' : ''}
            </p>
            <TableShell columns={['Listing', 'Owner', 'Status', 'Views / bookings', 'Submitted', '']}>
              {data.items.map((p) => (
                <tr key={p._id} className="border-b border-ink/5 align-top last:border-0">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      {p.images?.[0] && (
                        <img
                          src={imgUrl(p.images[0].url, 240)}
                          alt=""
                          loading="lazy"
                          className="h-12 w-16 shrink-0 rounded-lg object-cover"
                        />
                      )}
                      <div>
                        <p className="font-medium">{p.title}</p>
                        <p className="text-xs text-ink/60">
                          {categoryLabel(p.category)} · {p.city} · {formatPrice(p.price)} / {p.pricingPeriod}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <p>{p.owner?.name}</p>
                    <p className="text-xs text-ink/60">{p.owner?.email}</p>
                  </td>
                  <td className="px-4 py-3"><StatusBadge property={p} /></td>
                  <td className="px-4 py-3">{p.views} / {p.bookingCount}</td>
                  <td className="whitespace-nowrap px-4 py-3">{formatDay(p.createdAt)}</td>
                  <td className="px-4 py-3 text-right">
                    <button onClick={() => setReviewId(p._id)} className="btn-outline !px-3 !py-1">
                      Review
                    </button>
                  </td>
                </tr>
              ))}
            </TableShell>
            <Pagination page={data.page} pages={data.pages} onChange={setPage} />
          </>
        )}
      </div>

      {reviewId && (
        <PropertyReviewPanel id={reviewId} onClose={() => setReviewId(null)} onChanged={reload} />
      )}
    </div>
  )
}