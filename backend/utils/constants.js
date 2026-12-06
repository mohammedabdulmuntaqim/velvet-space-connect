export const CATEGORIES = ['villa', 'farm-house', 'pool-house', 'room', 'flat', 'pg', 'cabin', 'shop']

export const AMENITIES = [
  'Wi-Fi', 'Parking', 'Air Conditioning', 'Swimming Pool', 'Furnished', 'Pet Friendly',
  'Kitchen', 'TV', 'Garden', 'Power Backup', 'Security', 'Gym', 'Washing Machine', 'Balcony',
]

export const PRICING_PERIODS = ['night', 'day', 'month']
export const CANCELLATION_POLICIES = ['flexible', 'moderate', 'strict']

export const MAX_IMAGES = 30
export const BOOKING_STATUSES = ['pending', 'confirmed', 'rejected', 'cancelled', 'completed']

// Free cancellation window before check-in (same as the texts on the frontend)
export const CANCELLATION_HOURS = { flexible: 24, moderate: 5 * 24, strict: 14 * 24 }

export const MAX_STAY_NIGHTS = 365