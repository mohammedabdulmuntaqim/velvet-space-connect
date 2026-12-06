import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { SlidersHorizontal } from 'lucide-react'
import PropertyCard from '../components/PropertyCard'
import PropertyCardSkeleton from '../components/PropertyCardSkeleton'
import EmptyState from '../components/EmptyState'
import Pagination from '../components/Pagination'
import SearchFilters, { emptyFilters } from '../components/SearchFilters'
import { getProperties } from '../services/propertyService'
import getErrorMessage from '../utils/getErrorMessage'
import AiSearchBox from '../components/AiSearchBox'

const FILTER_KEYS = [
  'location', 'category', 'period', 'minPrice', 'maxPrice',
  'guests', 'bedrooms', 'rating', 'checkIn', 'checkOut',
]

// URL  ->  filter values
function readFilters(params) {
  const values = { ...emptyFilters }
  FILTER_KEYS.forEach((key) => {
    values[key] = params.get(key) || ''
  })
  values.amenities = params.get('amenities') ? params.get('amenities').split(',') : []
  return values
}

// Filter values  ->  URL
function buildParams(filters, sort) {
  const params = new URLSearchParams()
  FILTER_KEYS.forEach((key) => {
    if (filters[key]) params.set(key, filters[key])
  })
  if (filters.amenities.length) params.set('amenities', filters.amenities.join(','))
  if (sort && sort !== 'newest') params.set('sort', sort)
  return params // no "page", so a new search starts on page 1
}

export default function Explore() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [showFilters, setShowFilters] = useState(false) // used on phones
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const queryString = searchParams.toString()
  const filters = useMemo(() => readFilters(searchParams), [searchParams])
  const sort = searchParams.get('sort') || 'newest'
  const hasFilters = FILTER_KEYS.some((key) => filters[key]) || filters.amenities.length > 0

  // Load results every time the URL changes
  useEffect(() => {
    let ignore = false // stops an old request from overwriting a newer one
    setLoading(true)
    setError('')

    getProperties(Object.fromEntries(searchParams))
      .then((res) => { if (!ignore) setData(res) })
      .catch((err) => {
        if (!ignore) {
          setData(null)
          setError(getErrorMessage(err))
        }
      })
      .finally(() => { if (!ignore) setLoading(false) })

    return () => { ignore = true }
  }, [queryString])

  const applyFilters = (draft) => {
    setSearchParams(buildParams(draft, sort))
    setShowFilters(false)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const changeSort = (value) => setSearchParams(buildParams(filters, value))

  const changePage = (page) => {
    const next = new URLSearchParams(searchParams)
    if (page > 1) next.set('page', page)
    else next.delete('page')
    setSearchParams(next)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <div className="container-page py-10">
      <h1 className="font-display text-4xl font-bold">{hasFilters ? 'Search results' : 'Explore spaces'}</h1>
      <p className="mt-2 text-ink/70">Browse villas, farm houses, cabins, rooms and more.</p>

      <div className="mt-6">
        <AiSearchBox />
      </div>
      <button onClick={() => setShowFilters(!showFilters)} className="btn-outline mt-6 lg:hidden">
        <SlidersHorizontal size={18} /> {showFilters ? 'Hide filters' : 'Show filters'}
      </button>

      <div className="mt-6 grid gap-8 lg:grid-cols-[290px_1fr]">
        {/* Filters. Always visible on large screens, a toggle on phones. */}
        <aside className={`${showFilters ? 'block' : 'hidden'} lg:block`}>
          <div className="rounded-2xl bg-surface p-5 shadow-md lg:sticky lg:top-24 lg:max-h-[calc(100vh-7rem)] lg:overflow-y-auto">
            {/* "key" restarts the panel when the URL changes, so it always shows the applied filters */}
            <SearchFilters key={queryString} values={filters} onApply={applyFilters} />
          </div>
        </aside>

        {/* Results */}
        <section>
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-ink/60">
              {loading ? 'Searching...' : `${data?.total ?? 0} spaces found`}
            </p>
            <select
              value={sort}
              onChange={(e) => changeSort(e.target.value)}
              className="input !w-auto"
              aria-label="Sort properties"
            >
              <option value="newest">Newest first</option>
              <option value="popular">Most popular</option>
              <option value="price_asc">Price: low to high</option>
              <option value="price_desc">Price: high to low</option>
              <option value="rating">Highest rated</option>
            </select>
          </div>

          {loading ? (
            <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
              {Array.from({ length: 6 }).map((_, i) => <PropertyCardSkeleton key={i} />)}
            </div>
          ) : error ? (
            <EmptyState title="Could not load results" text={error} actionLabel="Clear filters" actionTo="/explore" />
          ) : !data.items.length ? (
            <EmptyState
              title="No spaces match your search"
              text="Try removing a filter or searching a wider area."
              actionLabel="Clear filters"
              actionTo="/explore"
            />
          ) : (
            <>
              <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
                {data.items.map((p) => <PropertyCard key={p._id} property={p} />)}
              </div>
              <Pagination page={data.page} pages={data.pages} onChange={changePage} />
            </>
          )}
        </section>
      </div>
    </div>
  )
}