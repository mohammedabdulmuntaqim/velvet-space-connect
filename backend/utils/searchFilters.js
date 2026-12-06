import { z } from 'zod'
import { AMENITIES, PRICING_PERIODS } from './constants.js'
import { todayIST } from './dates.js'

// The words people use for each property type -> the key we store
export const CATEGORY_WORDS = {
  villa: ['villa', 'villas'],
  'farm-house': ['farm house', 'farm houses', 'farmhouse', 'farmhouses', 'farm'],
  'pool-house': ['pool house', 'pool houses', 'poolhouse', 'poolhouses'],
  room: ['room', 'rooms'],
  flat: ['flat', 'flats', 'apartment', 'apartments'],
  pg: ['pg', 'pgs', 'pg accommodation', 'paying guest', 'hostel'],
  cabin: ['cabin', 'cabins'],
  shop: ['shop', 'shops', 'store', 'stores'],
}

// The words people use for each amenity -> the exact name we store
export const AMENITY_WORDS = {
  'Swimming Pool': ['swimming pool', 'swimming pools', 'pool', 'pools'],
  'Wi-Fi': ['wifi', 'wi-fi', 'wi fi', 'internet'],
  Parking: ['parking'],
  'Air Conditioning': ['air conditioning', 'air conditioned', 'air conditioner', 'ac', 'a/c'],
  Furnished: ['furnished'],
  'Pet Friendly': ['pet friendly', 'pet-friendly', 'pets allowed', 'pets'],
  Kitchen: ['kitchen'],
  TV: ['tv', 'television'],
  Garden: ['garden', 'lawn'],
  'Power Backup': ['power backup', 'generator', 'inverter'],
  Security: ['security'],
  Gym: ['gym'],
  'Washing Machine': ['washing machine'],
  Balcony: ['balcony'],
}

export const CATEGORY_PLURAL = {
  villa: 'villas', 'farm-house': 'farm houses', 'pool-house': 'pool houses', room: 'rooms',
  flat: 'flats', pg: 'PG accommodation', cabin: 'cabins', shop: 'shops',
}

export const CATEGORY_SINGULAR = {
  villa: 'villa', 'farm-house': 'farm house', 'pool-house': 'pool house', room: 'room',
  flat: 'flat', pg: 'PG', cabin: 'cabin', shop: 'shop',
}

const tidy = (value) => String(value ?? '').toLowerCase().replace(/_/g, ' ').replace(/\s+/g, ' ').trim()

const categoryLookup = new Map()
for (const [key, words] of Object.entries(CATEGORY_WORDS)) {
  categoryLookup.set(key, key)
  words.forEach((word) => categoryLookup.set(word, key))
}

const amenityLookup = new Map()
for (const name of AMENITIES) amenityLookup.set(name.toLowerCase(), name)
for (const [name, words] of Object.entries(AMENITY_WORDS)) {
  words.forEach((word) => amenityLookup.set(word, name))
}

export const toCategory = (value) => categoryLookup.get(tidy(value))
export const toAmenity = (value) => amenityLookup.get(tidy(value))

// Each filter is checked on its own. A bad value is dropped, and the good ones are kept.
const FIELD_SCHEMAS = {
  location: z.string().trim().min(2).max(80),
  period: z.enum(PRICING_PERIODS),
  minPrice: z.coerce.number().min(0).max(10000000),
  maxPrice: z.coerce.number().min(0).max(10000000),
  guests: z.coerce.number().int().min(1).max(100),
  bedrooms: z.coerce.number().int().min(1).max(50),
  rating: z.coerce.number().min(1).max(5),
  sort: z.enum(['newest', 'popular', 'price_asc', 'price_desc', 'rating']),
}

const isRealDate = (value) =>
  typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(Date.parse(value))

// Takes ANYTHING (rule output or AI output) and returns only safe, valid filters
export function cleanFilters(raw) {
  const input = raw && typeof raw === 'object' ? raw : {}
  const out = {}

  const category = toCategory(input.category)
  if (category) out.category = category

  for (const [key, schema] of Object.entries(FIELD_SCHEMAS)) {
    const value = input[key]
    if (value === undefined || value === null || value === '') continue
    const parsed = schema.safeParse(value)
    if (parsed.success) out[key] = parsed.data
  }

  // A place name may only contain letters, spaces and a few symbols
  if (out.location) {
    out.location = out.location.replace(/[^\p{L}\s.,'-]/gu, '').trim()
    if (out.location.length < 2) delete out.location
  }

  const amenities = (Array.isArray(input.amenities) ? input.amenities : [])
    .map((name) => toAmenity(name))
    .filter(Boolean)
  if (amenities.length) out.amenities = [...new Set(amenities)]

  if (out.minPrice !== undefined && out.maxPrice !== undefined && out.minPrice > out.maxPrice) {
    const low = out.maxPrice
    out.maxPrice = out.minPrice
    out.minPrice = low
  }

  // Dates: both or none, real, and not in the past
  const today = todayIST().toISOString().slice(0, 10)
  if (
    isRealDate(input.checkIn) && isRealDate(input.checkOut) &&
    input.checkIn >= today && input.checkOut > input.checkIn
  ) {
    out.checkIn = input.checkIn
    out.checkOut = input.checkOut
  }

  return out
}

// Filters -> a page of OUR website (never a link from the AI)
export function buildSearchPath(filters) {
  // Only a type was asked for: use the type's own page
  if (Object.keys(filters).length === 1 && filters.category) return `/category/${filters.category}`

  const params = new URLSearchParams()
  const keys = ['location', 'category', 'period', 'minPrice', 'maxPrice', 'guests', 'bedrooms', 'rating', 'checkIn', 'checkOut', 'sort']
  for (const key of keys) {
    if (filters[key] !== undefined) params.set(key, String(filters[key]))
  }
  if (filters.amenities?.length) params.set('amenities', filters.amenities.join(','))

  const query = params.toString()
  return query ? `/explore?${query}` : '/explore'
}

const money = (n) => Number(n).toLocaleString('en-IN')

function priceText(f) {
  const unit = f.period ? ` per ${f.period}` : ''
  if (f.minPrice !== undefined && f.maxPrice !== undefined) {
    return `between ${money(f.minPrice)} and ${money(f.maxPrice)} rupees${unit}`
  }
  if (f.maxPrice !== undefined) return `under ${money(f.maxPrice)} rupees${unit}`
  if (f.minPrice !== undefined) return `above ${money(f.minPrice)} rupees${unit}`
  return ''
}

// A friendly sentence that is shown and spoken: "Showing farm houses in Hyderabad for 8 guests."
export function describeFilters(f) {
  const parts = [f.category ? CATEGORY_PLURAL[f.category] : 'spaces']
  if (f.location) parts.push(`in ${f.location}`)
  if (f.guests) parts.push(`for ${f.guests} ${f.guests === 1 ? 'guest' : 'guests'}`)
  if (f.bedrooms) parts.push(`with ${f.bedrooms} or more bedrooms`)
  if (f.amenities?.length) parts.push(`with ${f.amenities.join(', ')}`)
  const price = priceText(f)
  if (price) parts.push(price)
  return `Showing ${parts.join(' ')}.`
}

// The filter rules written for the AI prompts
export function filterInstructions() {
  const today = todayIST().toISOString().slice(0, 10)
  return [
    'Filters (include only what the user clearly asked for. Never guess):',
    `- category: one of ${Object.keys(CATEGORY_WORDS).join(', ')}`,
    '- location: a city, state or place name',
    '- minPrice, maxPrice: numbers in rupees',
    `- period: one of ${PRICING_PERIODS.join(', ')}`,
    '- guests, bedrooms: whole numbers',
    '- rating: 1 to 5',
    `- amenities: a list using only these names: ${AMENITIES.join(', ')}`,
    `- checkIn, checkOut: YYYY-MM-DD, only if the user gave dates. Today is ${today}.`,
    '- sort: one of newest, popular, price_asc, price_desc, rating',
  ].join('\n')
}