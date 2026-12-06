import { Link, useLocation } from 'react-router-dom'
import { Star, MapPin } from 'lucide-react'
import WishlistButton from './WishlistButton'
import { formatPrice, categoryLabel } from '../utils/format'
import { imgUrl, imgSrcSet } from '../utils/image'

const CARRY = ['checkIn', 'checkOut', 'guests']

export default function PropertyCard({ property }) {
  const { search } = useLocation()
  const cover = property.images?.[0]?.url

  // Keep the dates and guests from a search, so the booking form is already filled in
  const current = new URLSearchParams(search)
  const carried = new URLSearchParams()
  CARRY.forEach((key) => {
    if (current.get(key)) carried.set(key, current.get(key))
  })
  const query = carried.toString()
  const to = `/property/${property._id}${query ? `?${query}` : ''}`

  return (
    <div className="group relative overflow-hidden rounded-2xl bg-surface shadow-md transition hover:-translate-y-1 hover:shadow-xl">
      <Link to={to} className="block">
        <div className="relative overflow-hidden">
          <img
            src={imgUrl(cover, 960)}
            srcSet={imgSrcSet(cover, [480, 960])}
            sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
            alt={property.title}
            loading="lazy"
            className="h-52 w-full object-cover transition duration-500 group-hover:scale-105"
          />
          <span className="absolute left-3 top-3 rounded-full bg-tint px-3 py-1 text-xs font-semibold text-velvet">
            {categoryLabel(property.category)}
          </span>
        </div>

        <div className="p-4">
          <div className="flex items-start justify-between gap-2">
            <h3 className="font-semibold">{property.title}</h3>
            {property.reviewCount > 0 ? (
              <span className="flex items-center gap-1 text-sm font-medium">
                <Star size={14} className="fill-amber-400 text-amber-400" />
                {property.averageRating.toFixed(1)}
              </span>
            ) : (
              <span className="text-xs font-medium text-velvet">New</span>
            )}
          </div>
          <p className="mt-1 flex items-center gap-1 text-sm text-ink/60">
            <MapPin size={14} /> {property.city}, {property.state}
          </p>
          <p className="mt-3">
            <span className="text-lg font-bold text-velvet">{formatPrice(property.price)}</span>
            <span className="text-sm text-ink/60"> / {property.pricingPeriod}</span>
          </p>
        </div>
      </Link>

      {/* A sibling of the link (not inside it), so clicking the heart never opens the page */}
      <WishlistButton propertyId={property._id} className="absolute right-3 top-3" />
    </div>
  )
}