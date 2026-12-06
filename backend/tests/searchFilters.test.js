import { test } from 'node:test'
import assert from 'node:assert/strict'
import { cleanFilters, buildSearchPath, describeFilters } from '../utils/searchFilters.js'
import { todayIST } from '../utils/dates.js'

const day = (offset) => new Date(todayIST().getTime() + offset * 86400000).toISOString().slice(0, 10)

test('keeps good values, fixes names, and drops bad ones', () => {
  const result = cleanFilters({
    category: 'Farm House',
    amenities: ['swimming pool', 'Jacuzzi'],
    guests: '8',
    minPrice: 9000,
    maxPrice: 1000,
    bedrooms: 0,
  })

  assert.deepEqual(result, {
    category: 'farm-house',
    amenities: ['Swimming Pool'], // "Jacuzzi" is not an amenity we have
    guests: 8,
    minPrice: 1000, // swapped, because the minimum was bigger
    maxPrice: 9000,
  })
})

test('returns nothing for anything that is not an object', () => {
  assert.deepEqual(cleanFilters('hello'), {})
  assert.deepEqual(cleanFilters(null), {})
})

test('drops dates in the past and keeps future dates', () => {
  assert.deepEqual(cleanFilters({ checkIn: '2020-01-01', checkOut: '2020-01-05' }), {})
  assert.deepEqual(cleanFilters({ checkIn: day(5), checkOut: day(7) }), { checkIn: day(5), checkOut: day(7) })
  assert.deepEqual(cleanFilters({ checkIn: day(7), checkOut: day(5) }), {}) // check-out before check-in
})

test('a place name cannot carry code characters', () => {
  const result = cleanFilters({ location: '<script>alert(1)</script>' })
  assert.ok(!/[<>()/]/.test(result.location ?? ''))
})

test('builds paths that stay inside our website', () => {
  assert.equal(buildSearchPath({ category: 'villa' }), '/category/villa')
  assert.equal(buildSearchPath({}), '/explore')

  const path = buildSearchPath({ category: 'cabin', location: 'Manali', amenities: ['Wi-Fi', 'Parking'] })
  assert.ok(path.startsWith('/explore?'))
  assert.ok(path.includes('location=Manali'))
  assert.ok(path.includes('amenities='))
})

test('describes the filters in a sentence', () => {
  const text = describeFilters({
    category: 'farm-house',
    location: 'Hyderabad',
    guests: 8,
    maxPrice: 6000,
    period: 'night',
  })
  assert.equal(text, 'Showing farm houses in Hyderabad for 8 guests under 6,000 rupees per night.')
})