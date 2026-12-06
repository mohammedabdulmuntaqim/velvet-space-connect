import { CATEGORY_WORDS, AMENITY_WORDS, cleanFilters } from './searchFilters.js'

/* ---------- Pages the assistant may open (the ONLY allowed targets) ---------- */

export const TARGET_LABELS = {
  home: 'the home page',
  explore: 'Explore',
  trending: 'trending spaces',
  about: 'the About page',
  contact: 'the Contact page',
  privacy: 'the Privacy Policy',
  terms: 'the Terms and Conditions',
  login: 'the login page',
  register: 'the registration page',
  notifications: 'your notifications',
  profile: 'your profile',
  my_bookings: 'your bookings',
  wishlist: 'your wishlist',
  bookings: 'your bookings',
  dashboard: 'your dashboard',
  owner_dashboard: 'your owner dashboard',
  owner_bookings: 'your booking requests',
  add_property: 'the Add property page',
  admin: 'the admin page',
}
export const TARGET_KEYS = Object.keys(TARGET_LABELS)

const TARGET_WORDS = [
  ['owner_dashboard', ['owner dashboard', 'my properties', 'my listings']],
  ['owner_bookings', ['booking requests', 'owner bookings']],
  ['add_property', ['add property', 'add a property', 'add listing', 'add a listing', 'list my property', 'new property', 'create listing']],
  ['my_bookings', ['my bookings', 'my booking', 'booking history', 'my trips', 'my reservations']],
  ['bookings', ['bookings', 'booking', 'reservations']],
  ['dashboard', ['dashboard']],
  ['wishlist', ['wishlist', 'wish list', 'saved properties', 'saved places', 'saved spaces', 'favourites', 'favorites']],
  ['notifications', ['notifications', 'notification', 'alerts']],
  ['profile', ['profile', 'my account', 'account', 'settings']],
  ['trending', ['trending']],
  ['explore', ['explore', 'all properties', 'all spaces', 'browse']],
  ['about', ['about us', 'about page', 'about']],
  ['contact', ['contact us', 'contact page', 'contact']],
  ['privacy', ['privacy policy', 'privacy']],
  ['terms', ['terms and conditions', 'terms', 'conditions']],
  ['login', ['login', 'log in', 'sign in']],
  ['register', ['register', 'sign up', 'signup', 'create account', 'create an account']],
  ['admin', ['admin dashboard', 'admin panel', 'admin']],
  ['home', ['home page', 'homepage', 'home', 'main page']],
]

// Longest phrases first, so "owner dashboard" wins over "dashboard"
const TARGET_PAIRS = TARGET_WORDS
  .flatMap(([key, words]) => words.map((word) => [word, key]))
  .sort((a, b) => b[0].length - a[0].length)

/* ---------- Reading the text ---------- */

const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\/-]/g, '\\$&')

// "Show me Villas in GOA!" -> "show me villas in goa"
export const normalize = (text) =>
  String(text)
    .toLowerCase()
    .replace(/₹/g, ' rs ')
    .replace(/[^a-z0-9\s,.\-/]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()

const has = (text, phrase) => new RegExp(`\\b${escapeRegex(phrase)}\\b`).test(text)

function findCategory(text) {
  let best = null
  for (const [key, words] of Object.entries(CATEGORY_WORDS)) {
    for (const word of words) {
      const match = new RegExp(`\\b${escapeRegex(word)}\\b`).exec(text)
      if (!match) continue
      // The earliest word wins. At the same spot, the longer word wins ("farm house" beats "farm").
      if (!best || match.index < best.index || (match.index === best.index && word.length > best.word.length)) {
        best = { key, word, index: match.index }
      }
    }
  }
  return best
}

function findAmenities(text) {
  const found = []
  for (const [name, words] of Object.entries(AMENITY_WORDS)) {
    if (words.some((word) => has(text, word))) found.push(name)
  }
  return found
}

/* ---------- Prices ---------- */

const CUR = '(?:rs\\.?|inr|rupees?)'
const NUM = '(\\d[\\d,]*(?:\\.\\d+)?)(?!\\d)\\s*(?:(k|thousand|lakhs?|lacs?)\\b)?'
// A number followed by these words is not a price (distance, people, stars...)
const NOT_UNIT = '(?!\\s*(?:km|kms|kilomet\\w*|miles?|minutes?|mins?|people|persons?|guests?|members|bedrooms?|bhk|stars?))'
const MONEY = `(?:${CUR}\\s*)?${NUM}\\s*(?:${CUR}\\b)?${NOT_UNIT}`

const MAX_RE = new RegExp(`\\b(?:under|below|less than|lesser than|upto|up to|within|maximum|max|not more than|at most|budget of|budget is|budget)\\s+${MONEY}`)
const MIN_RE = new RegExp(`\\b(?:above|over|more than|minimum|min|at least|starting from)\\s+${MONEY}`)
const BETWEEN_RE = new RegExp(`\\b(?:between|from)\\s+${MONEY}\\s+(?:and|to)\\s+${MONEY}`)
const BARE_PREFIX_RE = new RegExp(`\\b(?:rs\\.?|inr)\\s*${NUM}${NOT_UNIT}`)
const BARE_SUFFIX_RE = new RegExp(`${NUM}\\s*(?:rs|rupees?|inr)\\b${NOT_UNIT}`)

function amount(numText, unit) {
  let value = parseFloat(String(numText).replace(/,/g, ''))
  if (Number.isNaN(value)) return undefined
  if (unit === 'k' || unit === 'thousand') value *= 1000
  else if (unit && unit.startsWith('la')) value *= 100000
  return value >= 100 ? value : undefined // tiny numbers are not prices
}

function parsePrices(text) {
  const between = BETWEEN_RE.exec(text)
  if (between) {
    const a = amount(between[1], between[2])
    const b = amount(between[3], between[4])
    if (a !== undefined && b !== undefined) return { minPrice: Math.min(a, b), maxPrice: Math.max(a, b) }
  }

  const out = {}
  const max = MAX_RE.exec(text)
  if (max) out.maxPrice = amount(max[1], max[2])
  const min = MIN_RE.exec(text)
  if (min) out.minPrice = amount(min[1], min[2])

  // "villas 5000 rupees" or "rs 5000": we read it as a maximum
  if (out.maxPrice === undefined && out.minPrice === undefined) {
    const bare = BARE_PREFIX_RE.exec(text) || BARE_SUFFIX_RE.exec(text)
    if (bare) out.maxPrice = amount(bare[1], bare[2])
  }
  return out
}

/* ---------- Guests, bedrooms, rating, period, sort, place ---------- */

const GUESTS_RE = /\b(\d{1,3})\s*(?:people|persons?|guests?|members|adults|pax|friends|folks)\b/
const GROUP_RE = /\b(?:family|group) of (\d{1,3})\b/
const BEDROOMS_RE = /\b(\d{1,2})\s*[- ]?\s*(?:bhk|bedrooms?|bed rooms?|br)\b/
const RATING_RE = /\b(\d(?:\.\d)?)\s*\+?\s*stars?\b|\b(?:rated|rating)\s*(?:of|above|over|at least|more than)?\s*(\d(?:\.\d)?)\b/

const LOCATION_RE = /\b(?:in|near|nearby|around|at)\s+([a-z][a-z\s'-]{1,40}?)(?=\s+(?:for|with|under|below|above|over|less|more|within|upto|up|between|from|and|that|having|which|please|per|budget|rated|at|on|who|where)\b|[,.]|$)/
const NOT_A_PLACE = /^(?:my|the|a|an|your|our|me|this|that|these|those|any|all|some|good|nice|best|budget|which|what|here|there|it|you|us|home)\b/

function findPlace(text) {
  const match = LOCATION_RE.exec(text)
  if (!match) return undefined

  const place = match[1].trim()
  if (NOT_A_PLACE.test(place) || findCategory(place)) return undefined

  return place
    .split(' ')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ')
}

function findSort(text) {
  if (/\b(?:cheapest|lowest price|low price|least expensive|affordable)\b/.test(text)) return 'price_asc'
  if (/\b(?:most expensive|highest price)\b/.test(text)) return 'price_desc'
  if (/\b(?:best rated|top rated|highest rated|best reviewed)\b/.test(text)) return 'rating'
  if (/\b(?:most popular|popular|trending)\b/.test(text)) return 'popular'
  if (/\b(?:newest|latest|recently added)\b/.test(text)) return 'newest'
  return undefined
}

function findPeriod(text) {
  if (/\b(?:per night|a night|nightly|\/night)\b/.test(text)) return 'night'
  if (/\b(?:per month|a month|monthly|\/month)\b/.test(text)) return 'month'
  if (/\b(?:per day|a day|daily|\/day)\b/.test(text)) return 'day'
  return undefined
}

// "farmhouse near Hyderabad for 8 people with a pool under 6000 rupees" -> safe filters
export function parseSearchText(original) {
  let text = normalize(original)
  const raw = {}

  const category = findCategory(text)
  if (category) {
    raw.category = category.key
    // Take the type out, so "pool houses" is not also read as the "pool" amenity
    text = text.replace(new RegExp(`\\b${escapeRegex(category.word)}\\b`, 'g'), ' ')
  }

  const amenities = findAmenities(text)
  if (amenities.length) raw.amenities = amenities

  Object.assign(raw, parsePrices(text))

  const guests = GUESTS_RE.exec(text) || GROUP_RE.exec(text)
  if (guests) raw.guests = Number(guests[1])

  const bedrooms = BEDROOMS_RE.exec(text)
  if (bedrooms) raw.bedrooms = Number(bedrooms[1])

  const rating = RATING_RE.exec(text)
  if (rating) raw.rating = Number(rating[1] ?? rating[2])

  raw.period = findPeriod(text)
  raw.sort = findSort(text)
  raw.location = findPlace(text)

  return cleanFilters(raw)
}

// "go to my wishlist" -> "wishlist"
export function matchTarget(text) {
  for (const [phrase, key] of TARGET_PAIRS) {
    if (has(text, phrase)) return key
  }
  return null
}

/* ---------- Command or question? ---------- */

const COMMAND_START =
  /^(?:please |can you |could you |would you )?(?:open|go|take|show|find|search|list|display|navigate|visit|get|bring|give|i need|i want|i d like|i am looking|i m looking|looking for|need|want)\b/
const QUESTION_START = /^(?:what|whats|which|how|does|do|is|are|can|will|when|where|why|who|tell me|explain)\b/

export function looksLikeQuestion(original, text) {
  if (COMMAND_START.test(text)) return false
  return /\?\s*$/.test(String(original).trim()) || QUESTION_START.test(text)
}