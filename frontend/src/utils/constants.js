import {
  House, TreePine, Waves, BedDouble, Building2, Users, Mountain, Store,
} from 'lucide-react'

// "key" is what the backend stores. "label" is what people see.
export const CATEGORIES = [
  { key: 'villa', label: 'Villas', singular: 'Villa', icon: House },
  { key: 'farm-house', label: 'Farm Houses', singular: 'Farm House', icon: TreePine },
  { key: 'pool-house', label: 'Pool Houses', singular: 'Pool House', icon: Waves },
  { key: 'room', label: 'Rooms', singular: 'Room', icon: BedDouble },
  { key: 'flat', label: 'Flats', singular: 'Flat', icon: Building2 },
  { key: 'pg', label: 'PG Accommodation', singular: 'PG', icon: Users },
  { key: 'cabin', label: 'Cabins', singular: 'Cabin', icon: Mountain },
  { key: 'shop', label: 'Shops', singular: 'Shop', icon: Store },
]

export const CATEGORY_MAP = Object.fromEntries(CATEGORIES.map((c) => [c.key, c]))

export const AMENITIES = [
  'Wi-Fi', 'Parking', 'Air Conditioning', 'Swimming Pool', 'Furnished', 'Pet Friendly',
  'Kitchen', 'TV', 'Garden', 'Power Backup', 'Security', 'Gym', 'Washing Machine', 'Balcony',
]

export const PRICING_PERIODS = [
  { value: 'night', label: 'Per night' },
  { value: 'day', label: 'Per day' },
  { value: 'month', label: 'Per month' },
]

// Phase 6 must apply exactly these cancellation rules
export const CANCELLATION_POLICIES = [
  { value: 'flexible', label: 'Flexible', text: 'Free cancellation up to 24 hours before check-in.' },
  { value: 'moderate', label: 'Moderate', text: 'Free cancellation up to 5 days before check-in.' },
  { value: 'strict', label: 'Strict', text: 'Free cancellation up to 14 days before check-in.' },
]


export const MAX_IMAGES = 30