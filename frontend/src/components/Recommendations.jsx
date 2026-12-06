import { useEffect, useState } from 'react'
import PropertyCard from './PropertyCard'
import PropertyCardSkeleton from './PropertyCardSkeleton'
import { useAuth } from '../context/AuthContext'
import { getRecommendations } from '../services/aiService'

// Shown to customers only. It hides itself when there is nothing to show.
export default function Recommendations() {
  const { user } = useAuth()
  const [data, setData] = useState(null)
  const [failed, setFailed] = useState(false)

  const isCustomer = user?.role === 'customer'
  const userId = user?._id

  useEffect(() => {
    if (!isCustomer) {
      setData(null)
      return
    }

    let ignore = false
    setFailed(false)

    getRecommendations()
      .then((res) => { if (!ignore) setData(res) })
      .catch(() => { if (!ignore) setFailed(true) })

    return () => { ignore = true }
  }, [isCustomer, userId])

  if (!isCustomer || failed) return null
  if (data && data.items.length === 0) return null

  return (
    <section className="container-page mt-14">
      <h2 className="font-display text-3xl font-bold">
        {data?.basedOn === 'activity' ? 'Recommended for you' : 'Popular right now'}
      </h2>

      {data?.explanation && <p className="mt-2 max-w-3xl text-sm text-ink/70">{data.explanation}</p>}
      {data?.basedOn === 'activity' && (
        <p className="mt-1 text-xs text-ink/50">
          Picked by simple rules from your saved spaces, bookings and budget. It is not a machine-learning model.
        </p>
      )}

      <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {!data
          ? Array.from({ length: 3 }).map((_, i) => <PropertyCardSkeleton key={i} />)
          : data.items.map((item) => (
              <div key={item._id}>
                <PropertyCard property={item} />
                {item.reasons?.[0] && (
                  <p className="mt-2 px-1 text-xs font-medium text-velvet">{item.reasons[0]}</p>
                )}
              </div>
            ))}
      </div>
    </section>
  )
}