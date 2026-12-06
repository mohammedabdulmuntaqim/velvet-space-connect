import { useState } from 'react'
import toast from 'react-hot-toast'
import FormField from './FormField'
import { CATEGORIES, AMENITIES, PRICING_PERIODS } from '../utils/constants'

const today = () => new Date().toISOString().split('T')[0]

// "values" = filters currently applied. "onApply" gets the new ones.
export default function SearchFilters({ values, onApply }) {
  const [draft, setDraft] = useState(values)

  const set = (key, value) => setDraft((d) => ({ ...d, [key]: value }))

  const toggleAmenity = (name) =>
    setDraft((d) => ({
      ...d,
      amenities: d.amenities.includes(name)
        ? d.amenities.filter((a) => a !== name)
        : [...d.amenities, name],
    }))

  const apply = (e) => {
    e.preventDefault()

    if (draft.minPrice && draft.maxPrice && Number(draft.minPrice) > Number(draft.maxPrice)) {
      return toast.error('Minimum price cannot be more than maximum price')
    }
    if (draft.checkIn && draft.checkOut && draft.checkOut <= draft.checkIn) {
      return toast.error('Check-out must be after check-in')
    }
    onApply(draft)
  }

  return (
    <form onSubmit={apply} className="space-y-4" noValidate>
      <h2 className="font-display text-xl font-bold">Filters</h2>

      <FormField label="Location">
        <input
          className="input"
          placeholder="City, state or name"
          value={draft.location}
          onChange={(e) => set('location', e.target.value)}
        />
      </FormField>

      <FormField label="Property type">
        <select className="input" value={draft.category} onChange={(e) => set('category', e.target.value)}>
          <option value="">All types</option>
          {CATEGORIES.map((c) => <option key={c.key} value={c.key}>{c.label}</option>)}
        </select>
      </FormField>

      <FormField label="Price period">
        <select className="input" value={draft.period} onChange={(e) => set('period', e.target.value)}>
          <option value="">Any</option>
          {PRICING_PERIODS.map((p) => <option key={p.value} value={p.value}>{p.label}</option>)}
        </select>
      </FormField>

      <div className="grid grid-cols-2 gap-3">
        <FormField label="Min price (₹)">
          <input
            type="number"
            min="0"
            className="input"
            value={draft.minPrice}
            onChange={(e) => set('minPrice', e.target.value)}
          />
        </FormField>
        <FormField label="Max price (₹)">
          <input
            type="number"
            min="0"
            className="input"
            value={draft.maxPrice}
            onChange={(e) => set('maxPrice', e.target.value)}
          />
        </FormField>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <FormField label="Guests">
          <input
            type="number"
            min="1"
            className="input"
            placeholder="Any"
            value={draft.guests}
            onChange={(e) => set('guests', e.target.value)}
          />
        </FormField>
        <FormField label="Bedrooms">
          <select className="input" value={draft.bedrooms} onChange={(e) => set('bedrooms', e.target.value)}>
            <option value="">Any</option>
            {[1, 2, 3, 4, 5].map((n) => <option key={n} value={n}>{n}+</option>)}
          </select>
        </FormField>
      </div>

      <FormField label="Minimum rating">
        <select className="input" value={draft.rating} onChange={(e) => set('rating', e.target.value)}>
          <option value="">Any</option>
          <option value="3">3 stars and up</option>
          <option value="4">4 stars and up</option>
          <option value="4.5">4.5 stars and up</option>
        </select>
      </FormField>

      <div>
        <p className="mb-2 text-sm font-medium">Amenities</p>
        <div className="space-y-2">
          {AMENITIES.map((name) => (
            <label key={name} className="flex cursor-pointer items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={draft.amenities.includes(name)}
                onChange={() => toggleAmenity(name)}
                className="h-4 w-4 accent-velvet"
              />
              {name}
            </label>
          ))}
        </div>
      </div>

      <div>
        <p className="mb-2 text-sm font-medium">Dates</p>
        <div className="grid grid-cols-2 gap-3">
          <input
            type="date"
            min={today()}
            className="input"
            aria-label="Check-in"
            value={draft.checkIn}
            onChange={(e) => set('checkIn', e.target.value)}
          />
          <input
            type="date"
            min={draft.checkIn || today()}
            className="input"
            aria-label="Check-out"
            value={draft.checkOut}
            onChange={(e) => set('checkOut', e.target.value)}
          />
        </div>
        <p className="mt-1 text-xs text-ink/60">Availability for these dates is checked when you book.</p>
      </div>

      <div className="flex gap-3">
        <button type="submit" className="btn-primary flex-1">Apply filters</button>
        <button
          type="button"
          onClick={() => onApply({ ...draft, ...emptyFilters })}
          className="btn-outline"
        >
          Reset
        </button>
      </div>
    </form>
  )
}

export const emptyFilters = {
  location: '', category: '', period: '', minPrice: '', maxPrice: '',
  guests: '', bedrooms: '', rating: '', amenities: [], checkIn: '', checkOut: '',
}