import { test } from 'node:test'
import assert from 'node:assert/strict'
import { parseSearchText, matchTarget, normalize, looksLikeQuestion } from '../utils/commandParser.js'

test('reads a full search sentence', () => {
  const filters = parseSearchText(
    'I need a farmhouse near Hyderabad for 8 people with a swimming pool and a budget of 6000 rupees per night'
  )
  assert.deepEqual(filters, {
    category: 'farm-house',
    location: 'Hyderabad',
    guests: 8,
    amenities: ['Swimming Pool'],
    maxPrice: 6000,
    period: 'night',
  })
})

test('reads a price limit without any type', () => {
  assert.deepEqual(parseSearchText('Find properties below 5000 rupees'), { maxPrice: 5000 })
})

test('reads bedrooms and a price range with k', () => {
  assert.deepEqual(parseSearchText('3 bedroom villa between 3k and 8k'), {
    category: 'villa',
    bedrooms: 3,
    minPrice: 3000,
    maxPrice: 8000,
  })
})

test('reads place, guests and budget together', () => {
  assert.deepEqual(parseSearchText('I want 3 bhk villa in Goa for 6 guests under 15000'), {
    category: 'villa',
    bedrooms: 3,
    location: 'Goa',
    guests: 6,
    maxPrice: 15000,
  })
})

test('reads a type with an amenity', () => {
  assert.deepEqual(parseSearchText('Show cabins with swimming pools'), {
    category: 'cabin',
    amenities: ['Swimming Pool'],
  })
})

test('reads a type with a place', () => {
  assert.deepEqual(parseSearchText('Show me available rooms in Hyderabad'), {
    category: 'room',
    location: 'Hyderabad',
  })
})

test('reads a sort word', () => {
  assert.deepEqual(parseSearchText('cheapest cabins in Manali'), {
    category: 'cabin',
    sort: 'price_asc',
    location: 'Manali',
  })
})

test('a type alone gives only the type', () => {
  assert.deepEqual(parseSearchText('Open villas'), { category: 'villa' })
})

test('"in my wishlist" is not a place', () => {
  assert.equal(parseSearchText('look at my wishlist').location, undefined)
})

test('finds the page the user wants', () => {
  assert.equal(matchTarget(normalize('go to my wishlist')), 'wishlist')
  assert.equal(matchTarget(normalize('Navigate to owner dashboard')), 'owner_dashboard')
  assert.equal(matchTarget(normalize('open my bookings')), 'my_bookings')
  assert.equal(matchTarget(normalize('open trending')), 'trending')
  assert.equal(matchTarget(normalize('hello there')), null)
})

test('tells commands from questions', () => {
  const question = 'What is the cancellation policy?'
  assert.equal(looksLikeQuestion(question, normalize(question)), true)

  const command = 'Show me villas'
  assert.equal(looksLikeQuestion(command, normalize(command)), false)
})

test('normalize cleans the text', () => {
  assert.equal(normalize('Show ME Villas!!'), 'show me villas')
})