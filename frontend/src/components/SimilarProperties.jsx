import { useEffect, useState } from 'react'
import PropertyCard from './PropertyCard'
import { getProperties } from '../services/propertyService'

export default function SimilarProperties({ category, currentId }) {
  const [items, setItems] = useState([])

  useEffect(() => {
    getProperties({ category, limit: 4 })
      .then((res) => setItems(res.items.filter((p) => p._id !== currentId).slice(0, 3)))
      .catch(() => {}) // similar spaces are optional, so ignore errors
  }, [category, currentId])

  if (!items.length) return null

  return (
    <section className="mt-14">
      <h2 className="font-display text-2xl font-bold">Similar spaces</h2>
      <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((p) => <PropertyCard key={p._id} property={p} />)}
      </div>
    </section>
  )
}