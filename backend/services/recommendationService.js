import Wishlist from '../models/Wishlist.js'
import Booking from '../models/Booking.js'
import Property from '../models/Property.js'
import { generateJson } from './aiClient.js'
import { CATEGORY_SINGULAR } from '../utils/searchFilters.js'

const PUBLIC_FILTER = { status: 'approved', isActive: true }
const HOW_MANY = 6
const ONE_HOUR = 60 * 60 * 1000

const PROJECTION = {
  title: 1, category: 1, city: 1, state: 1, price: 1, pricingPeriod: 1, averageRating: 1,
  reviewCount: 1, maxGuests: 1, bedrooms: 1, amenities: 1, popularityScore: 1, createdAt: 1,
  images: { $slice: 1 },
}

// The AI explanation is remembered for an hour, so one visitor does not use up the free quota
const explanationCache = new Map()

const add = (map, key, weight) => map.set(key, (map.get(key) || 0) + weight)

/* ---------- 1) What do we know about this guest? (saved spaces and bookings) ---------- */

async function loadActivity(userId) {
  const [saved, bookings] = await Promise.all([
    Wishlist.find({ user: userId }).select('property'),
    Booking.find({ customer: userId, status: { $in: ['pending', 'confirmed', 'completed'] } }).select('property'),
  ])

  const savedIds = saved.map((row) => String(row.property))
  const bookedIds = bookings.map((row) => String(row.property))
  const ids = [...new Set([...savedIds, ...bookedIds])]

  const properties = ids.length
    ? await Property.find({ _id: { $in: ids } }).select('category city price pricingPeriod amenities')
    : []

  return { savedIds, bookedIds, ids, properties }
}

function buildProfile({ savedIds, bookedIds, properties }) {
  const categories = new Map()
  const cities = new Map()
  const amenities = new Map()
  const prices = {} // per pricing period, so a monthly rent is never compared with a nightly price

  for (const p of properties) {
    const id = String(p._id)
    const weight = (savedIds.includes(id) ? 1 : 0) + (bookedIds.includes(id) ? 2 : 0) // a booking counts more
    add(categories, p.category, weight)
    add(cities, p.city.toLowerCase(), weight)
    p.amenities.forEach((name) => add(amenities, name, 1))

    if (!prices[p.pricingPeriod]) prices[p.pricingPeriod] = []
    prices[p.pricingPeriod].push(p.price)
  }

  const budget = {}
  for (const [period, list] of Object.entries(prices)) {
    budget[period] = { min: Math.min(...list), max: Math.max(...list) }
  }

  const topAmenities = [...amenities.entries()].sort((a, b) => b[1] - a[1]).slice(0, 3).map(([name]) => name)
  return { categories, cities, budget, topAmenities }
}

/* ---------- 2) Score every candidate with simple rules ---------- */

function score(p, profile) {
  let points = 0
  const reasons = []

  if (profile.categories.get(p.category)) {
    points += 3
    reasons.push(`Similar to the ${CATEGORY_SINGULAR[p.category]} spaces you saved or booked`)
  }
  if (profile.cities.get(p.city.toLowerCase())) {
    points += 3
    reasons.push(`In ${p.city}, where you already looked`)
  }

  const range = profile.budget[p.pricingPeriod]
  if (range && p.price >= range.min * 0.7 && p.price <= range.max * 1.3) {
    points += 2
    reasons.push('Within your usual budget')
  }

  const shared = p.amenities.filter((name) => profile.topAmenities.includes(name))
  if (shared.length) {
    points += Math.min(shared.length, 3)
    reasons.push(`Has ${shared.slice(0, 3).join(', ')}`)
  }

  if (p.reviewCount > 0) points += p.averageRating / 5 // a small bonus for good ratings
  points += Math.min(p.popularityScore, 100) / 100 // and a tiny one for popularity, to break ties

  return { points, reasons }
}

/* ---------- 3) A short friendly explanation. It only retells the rule results. ---------- */

const EXPLAIN_SYSTEM = `You write ONE friendly paragraph, at most 55 words, explaining why these spaces are suggested to a guest.
Use only the facts given. The picks come from simple rules over the guest's saved spaces, bookings and budget.
Never say machine learning, algorithm, trained model or personalised AI. Never invent details.
Reply with JSON only: {"explanation": "..."}`

async function explain(userId, items) {
  const key = `${userId}:${items.map((item) => item._id).join(',')}`
  const cached = explanationCache.get(key)
  if (cached && cached.expires > Date.now()) return cached.text

  try {
    const facts = items.map((item) => ({
      title: item.title,
      type: CATEGORY_SINGULAR[item.category],
      city: item.city,
      reasons: item.reasons,
    }))

    const result = await generateJson({
      system: EXPLAIN_SYSTEM,
      prompt: `FACTS: ${JSON.stringify(facts)}`,
      maxOutputTokens: 1024,
    })

    const text = String(result.explanation ?? '').replace(/[*#_`]/g, '').trim().slice(0, 400)
    if (!text) return null

    if (explanationCache.size > 500) explanationCache.clear()
    explanationCache.set(key, { text, expires: Date.now() + ONE_HOUR })
    return text
  } catch {
    return null // no AI is fine: the page still shows the rule-based reasons
  }
}

/* ---------- The recommendations ---------- */

export async function getRecommendations(user) {
  const activity = await loadActivity(user._id)

  const candidates = await Property.find(
    { ...PUBLIC_FILTER, _id: { $nin: activity.ids } }, // spaces they already saved or booked are left out
    PROJECTION
  )
    .sort({ popularityScore: -1, createdAt: -1 })
    .limit(80)

  // A new guest has no activity yet: show what is popular
  if (activity.properties.length === 0) {
    const items = candidates
      .slice(0, HOW_MANY)
      .map((doc) => ({ ...doc.toObject(), reasons: ['Popular right now'] }))

    return {
      items,
      basedOn: 'popular',
      explanation: 'These are the most popular spaces right now. Save a few spaces or make a booking, and your picks will match your taste.',
    }
  }

  const profile = buildProfile(activity)
  const items = candidates
    .map((doc) => ({ doc, ...score(doc, profile) }))
    .sort((a, b) => b.points - a.points)
    .slice(0, HOW_MANY)
    .map(({ doc, reasons }) => ({
      ...doc.toObject(),
      reasons: reasons.length ? reasons : ['Popular right now'],
    }))

  return { items, basedOn: 'activity', explanation: await explain(user._id, items) }
}