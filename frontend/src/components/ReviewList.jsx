import { useEffect, useState } from 'react'
import { StarRating } from './Stars'
import { getPropertyReviews } from '../services/reviewService'

export default function ReviewList({ propertyId, averageRating, reviewCount }) {
  const [reviews, setReviews] = useState(null)

  useEffect(() => {
    let ignore = false
    getPropertyReviews(propertyId)
      .then((res) => { if (!ignore) setReviews(res.reviews) })
      .catch(() => { if (!ignore) setReviews([]) })

    return () => { ignore = true }
  }, [propertyId])

  return (
    <section>
      <h2 className="font-display text-2xl font-bold">Reviews</h2>

      {reviewCount > 0 && (
        <p className="mt-2 flex items-center gap-2 text-sm text-ink/70">
          <StarRating value={averageRating} size={18} />
          <span className="font-semibold text-ink">{averageRating.toFixed(1)}</span>
          <span>· {reviewCount} {reviewCount === 1 ? 'review' : 'reviews'}</span>
        </p>
      )}

      {reviews === null ? (
        <div className="mt-4 h-20 animate-pulse rounded-2xl bg-ink/10" />
      ) : reviews.length === 0 ? (
        <p className="mt-3 text-sm text-ink/60">No reviews yet. Guests can review after their stay.</p>
      ) : (
        <ul className="mt-4 space-y-4">
          {reviews.map((r) => (
            <li key={r._id} className="rounded-2xl bg-surface p-4 shadow-md">
              <div className="flex items-center justify-between gap-3">
                <p className="font-semibold">{r.author}</p>
                <p className="text-xs text-ink/50">
                  {new Date(r.createdAt).toLocaleDateString('en-IN', { month: 'short', year: 'numeric' })}
                </p>
              </div>
              <div className="mt-1">
                <StarRating value={r.rating} />
              </div>
              {r.comment && <p className="mt-2 whitespace-pre-line text-sm text-ink/80">{r.comment}</p>}
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}