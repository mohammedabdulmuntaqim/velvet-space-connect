import { useEffect, useState } from 'react'
import PropertyCard from './PropertyCard'
import PropertyCardSkeleton from './PropertyCardSkeleton'
import EmptyState from './EmptyState'
import Pagination from './Pagination'
import { getProperties } from '../services/propertyService'
import getErrorMessage from '../utils/getErrorMessage'

const gridClass = 'grid gap-6 sm:grid-cols-2 lg:grid-cols-3'

export default function PropertyList({ category, sort = 'newest', limit = 12, paginate = true }) {
  const [page, setPage] = useState(1)
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let ignore = false // stops an old request from overwriting a newer one
    setLoading(true)
    setError('')

    getProperties({ category, sort, limit, page })
      .then((res) => { if (!ignore) setData(res) })
      .catch((err) => { if (!ignore) setError(getErrorMessage(err)) })
      .finally(() => { if (!ignore) setLoading(false) })

    return () => { ignore = true }
  }, [category, sort, limit, page])

  const changePage = (newPage) => {
    setPage(newPage)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  if (loading) {
    return (
      <div className={gridClass}>
        {Array.from({ length: Math.min(limit, 6) }).map((_, i) => (
          <PropertyCardSkeleton key={i} />
        ))}
      </div>
    )
  }

  if (error) return <EmptyState title="Could not load properties" text={error} />

  if (!data.items.length) {
    return <EmptyState title="No spaces found" text="Nothing is listed here yet. Please check back soon or try another category." />
  }

  return (
    <>
      {paginate && <p className="mb-4 text-sm text-ink/60">{data.total} spaces found</p>}
      <div className={gridClass}>
        {data.items.map((p) => <PropertyCard key={p._id} property={p} />)}
      </div>
      {paginate && <Pagination page={data.page} pages={data.pages} onChange={changePage} />}
    </>
  )
}