import { useState } from 'react'
import { Star } from 'lucide-react'

// Shows a rating like 4.5 as filled stars (rounded to the nearest whole star)
export function StarRating({ value, size = 16 }) {
  const filled = Math.round(value)

  return (
    <span className="inline-flex" role="img" aria-label={`${value} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <Star
          key={n}
          size={size}
          className={n <= filled ? 'fill-amber-400 text-amber-400' : 'text-ink/25'}
        />
      ))}
    </span>
  )
}

// Five stars the guest can click to choose a rating
export function StarPicker({ value, onChange }) {
  const [hover, setHover] = useState(0)

  return (
    <div className="flex gap-1" onMouseLeave={() => setHover(0)}>
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          key={n}
          type="button"
          onClick={() => onChange(n)}
          onMouseEnter={() => setHover(n)}
          aria-label={`${n} ${n === 1 ? 'star' : 'stars'}`}
          className="p-0.5"
        >
          <Star
            size={30}
            className={(hover || value) >= n ? 'fill-amber-400 text-amber-400' : 'text-ink/30'}
          />
        </button>
      ))}
    </div>
  )
}