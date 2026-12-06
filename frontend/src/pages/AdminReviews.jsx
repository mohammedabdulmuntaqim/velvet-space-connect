import { useState } from 'react'
import { Link } from 'react-router-dom'
import toast from 'react-hot-toast'
import { Trash2 } from 'lucide-react'
import EmptyState from '../components/EmptyState'
import Pagination from '../components/Pagination'
import ReasonDialog from '../components/ReasonDialog'
import { StarRating } from '../components/Stars'
import useAdminList from '../hooks/useAdminList'
import { getAdminReviews, deleteReview } from '../services/adminService'
import { formatDay } from '../utils/format'
import getErrorMessage from '../utils/getErrorMessage'

export default function AdminReviews() {
  const [page, setPage] = useState(1)
  const [target, setTarget] = useState(null)
  const [busy, setBusy] = useState(false)

  const { data, loading, error, reload } = useAdminList(getAdminReviews, { page, limit: 10 })

  const remove = async () => {
    setBusy(true)
    try {
      await deleteReview(target._id)
      toast.success('Review removed. The rating was updated.')
      setTarget(null)
      reload()
    } catch (err) {
      toast.error(getErrorMessage(err))
    } finally {
      setBusy(false)
    }
  }

  return (
    <div>
      <h2 className="font-display text-2xl font-bold">Reviews</h2>
      <p className="mt-1 text-sm text-ink/60">Remove reviews that are abusive, fake, or break the rules.</p>

      <div className="mt-6">
        {error ? (
          <EmptyState title="Could not load reviews" text={error} />
        ) : loading && !data ? (
          <div className="h-40 animate-pulse rounded-2xl bg-ink/10" />
        ) : data.items.length === 0 ? (
          <EmptyState title="No reviews yet" text="Reviews appear here after guests finish their stays." />
        ) : (
          <>
            <p className="mb-3 text-sm text-ink/60">{data.total} reviews</p>
            <ul className="space-y-3">
              {data.items.map((r) => (
                <li key={r._id} className="flex items-start justify-between gap-4 rounded-2xl bg-surface p-4 shadow-md">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-3">
                      <StarRating value={r.rating} />
                      {r.propertyId ? (
                        <Link to={`/property/${r.propertyId}`} className="font-semibold hover:text-velvet">
                          {r.propertyTitle}
                        </Link>
                      ) : (
                        <span className="font-semibold">{r.propertyTitle}</span>
                      )}
                    </div>
                    <p className="mt-1 text-xs text-ink/60">
                      {r.author} ({r.authorEmail}) · {formatDay(r.createdAt)}
                    </p>
                    {r.comment ? (
                      <p className="mt-2 whitespace-pre-line break-words text-sm text-ink/80">{r.comment}</p>
                    ) : (
                      <p className="mt-2 text-sm text-ink/50">No comment</p>
                    )}
                  </div>
                  <button
                    onClick={() => setTarget(r)}
                    aria-label="Delete review"
                    className="shrink-0 rounded-full p-2 text-red-500 transition hover:bg-red-500/10"
                  >
                    <Trash2 size={18} />
                  </button>
                </li>
              ))}
            </ul>
            <Pagination page={data.page} pages={data.pages} onChange={setPage} />
          </>
        )}
      </div>

      <ReasonDialog
        open={!!target}
        showReason={false}
        title="Delete this review?"
        text="It is removed for good, and the property's star rating is worked out again."
        confirmLabel="Delete review"
        cancelLabel="Cancel"
        loading={busy}
        onConfirm={remove}
        onCancel={() => setTarget(null)}
      />
    </div>
  )
}