import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { MapPin, Star, Users, BedDouble, Bath, Check, ShieldCheck, Navigation } from 'lucide-react'
import ImageGallery from '../components/ImageGallery'
import SimilarProperties from '../components/SimilarProperties'
import EmptyState from '../components/EmptyState'
import BookingCard from '../components/BookingCard'
import WishlistButton from '../components/WishlistButton'
import { getProperty } from '../services/propertyService'
import { CANCELLATION_POLICIES } from '../utils/constants'
import { categoryLabel } from '../utils/format'
import getErrorMessage from '../utils/getErrorMessage'
import ReviewList from '../components/ReviewList'

export default function PropertyDetails() {
  const { id } = useParams()
  const [property, setProperty] = useState(null)
  const [error, setError] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let ignore = false
    setLoading(true)
    setError(null)
    setProperty(null)
    window.scrollTo(0, 0)

    getProperty(id)
      .then((res) => { if (!ignore) setProperty(res.property) })
      .catch((err) => { if (!ignore) setError(err) })
      .finally(() => { if (!ignore) setLoading(false) })

    return () => { ignore = true }
  }, [id])

  if (loading) {
    return (
      <div className="container-page animate-pulse py-10">
        <div className="h-8 w-1/2 rounded bg-ink/10" />
        <div className="mt-6 h-96 rounded-2xl bg-ink/10" />
      </div>
    )
  }

  if (error) {
    const notFound = error.response?.status === 404
    return (
      <div className="container-page py-16">
        <EmptyState
          title={notFound ? 'This space is not available' : 'Could not load this space'}
          text={notFound ? 'It may have been removed or is not published yet.' : getErrorMessage(error)}
          actionLabel="Explore other spaces"
          actionTo="/explore"
        />
      </div>
    )
  }

  const policy = CANCELLATION_POLICIES.find((p) => p.value === property.cancellationPolicy)

  return (
    <div className="container-page py-8">
      <div className="mb-5">
        <span className="rounded-full bg-tint px-3 py-1 text-xs font-semibold text-velvet">
          {categoryLabel(property.category)}
        </span>
        <div className="mt-3 flex items-start justify-between gap-4">
          <h1 className="font-display text-3xl font-bold sm:text-4xl">{property.title}</h1>
          <WishlistButton propertyId={property._id} className="shrink-0 border border-ink/10" />
        </div>
        <p className="mt-2 flex flex-wrap items-center gap-4 text-sm text-ink/70">
          <span className="flex items-center gap-1">
            <MapPin size={16} /> {property.city}, {property.state}, {property.country}
          </span>
          {property.reviewCount > 0 && (
            <span className="flex items-center gap-1">
              <Star size={16} className="fill-amber-400 text-amber-400" />
              {property.averageRating.toFixed(1)} ({property.reviewCount} reviews)
            </span>
          )}
        </p>
      </div>

      <ImageGallery images={property.images} title={property.title} />

      <div className="mt-8 grid gap-8 lg:grid-cols-3">
        {/* Left: details */}
        <div className="space-y-8 lg:col-span-2">
          <div className="flex flex-wrap gap-6 rounded-2xl bg-surface p-5 shadow-md">
            <span className="flex items-center gap-2"><Users size={20} className="text-velvet" /> Up to {property.maxGuests} guests</span>
            {property.bedrooms > 0 && (
              <span className="flex items-center gap-2"><BedDouble size={20} className="text-velvet" /> {property.bedrooms} bedrooms</span>
            )}
            {property.bathrooms > 0 && (
              <span className="flex items-center gap-2"><Bath size={20} className="text-velvet" /> {property.bathrooms} bathrooms</span>
            )}
          </div>

          <section>
            <h2 className="font-display text-2xl font-bold">About this space</h2>
            <p className="mt-3 whitespace-pre-line text-ink/80">{property.description}</p>
          </section>

          {property.amenities.length > 0 && (
            <section>
              <h2 className="font-display text-2xl font-bold">Amenities</h2>
              <ul className="mt-3 grid gap-3 sm:grid-cols-2">
                {property.amenities.map((a) => (
                  <li key={a} className="flex items-center gap-2">
                    <Check size={18} className="text-velvet" /> {a}
                  </li>
                ))}
              </ul>
            </section>
          )}

          {property.rules.length > 0 && (
            <section>
              <h2 className="font-display text-2xl font-bold">House rules</h2>
              <ul className="mt-3 list-disc space-y-1 pl-5 text-ink/80">
                {property.rules.map((r) => <li key={r}>{r}</li>)}
              </ul>
            </section>
          )}

          {policy && (
            <section>
              <h2 className="font-display text-2xl font-bold">Cancellation policy</h2>
              <p className="mt-3 flex items-start gap-2 text-ink/80">
                <ShieldCheck size={20} className="mt-0.5 shrink-0 text-velvet" />
                <span><strong>{policy.label}.</strong> {policy.text}</span>
              </p>
            </section>
          )}

          <section>
            <h2 className="font-display text-2xl font-bold">Location</h2>
            <p className="mt-3 flex items-start gap-2 text-ink/80">
              <MapPin size={18} className="mt-0.5 shrink-0 text-velvet" />
              <span>
                {property.address}
                <br />
                {property.city}, {property.state}, {property.country}
              </span>
            </p>

            {property.mapsLink && (
              <>
                {/* The link was checked on the server: only real Google Maps links are saved */}
                <a
                  href={property.mapsLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-primary mt-4"
                >
                  <Navigation size={18} /> Get directions
                </a>
                <p className="mt-2 text-xs text-ink/60">Opens in Google Maps.</p>
              </>
            )}
          </section>
          <ReviewList
            propertyId={property._id}
            averageRating={property.averageRating}
            reviewCount={property.reviewCount}
          />
          {property.owner && (
            <section className="rounded-2xl bg-surface p-5 shadow-md">
              <p className="text-sm text-ink/60">Hosted by</p>
              <p className="text-lg font-semibold">{property.owner.name}</p>
              <p className="text-sm text-ink/60">
                Member since {new Date(property.owner.createdAt).getFullYear()}
              </p>
            </section>
          )}
        </div>

        {/* Right: booking card */}
        <aside className="h-fit rounded-2xl bg-surface p-6 shadow-lg lg:sticky lg:top-24">
          <BookingCard property={property} />
        </aside>
      </div>

      <SimilarProperties category={property.category} currentId={property._id} />
    </div>
  )
}