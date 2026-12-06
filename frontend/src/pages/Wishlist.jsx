import { useEffect, useState } from 'react'
import PropertyCard from '../components/PropertyCard'
import EmptyState from '../components/EmptyState'
import { useWishlist } from '../context/WishlistContext'
import { getWishlist } from '../services/wishlistService'
import getErrorMessage from '../utils/getErrorMessage'

export default function Wishlist() {
  const { ids, ready } = useWishlist()
  const [items, setItems] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    getWishlist()
      .then((res) => setItems(res.properties))
      .catch((err) => setError(getErrorMessage(err)))
  }, [])

  // A card disappears at once when its heart is un-filled
  const shown = items ? items.filter((p) => !ready || ids.includes(p._id)) : []

  return (
    <div className="container-page py-10">
      <h1 className="font-display text-4xl font-bold">My wishlist</h1>
      <p className="mt-2 text-ink/70">Spaces you saved for later.</p>

      <div className="mt-8">
        {error ? (
          <EmptyState title="Could not load your wishlist" text={error} />
        ) : !items ? (
          <div className="h-48 animate-pulse rounded-2xl bg-ink/10" />
        ) : shown.length === 0 ? (
          <EmptyState
            title="Your wishlist is empty"
            text="Tap the heart on any space to save it here."
            actionLabel="Explore spaces"
            actionTo="/explore"
          />
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {shown.map((p) => <PropertyCard key={p._id} property={p} />)}
          </div>
        )}
      </div>
    </div>
  )
}