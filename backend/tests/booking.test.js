import { test } from 'node:test'
import assert from 'node:assert/strict'
import { parseDate, diffDays } from '../utils/dates.js'
import { calculatePrice } from '../services/bookingService.js'

test('dates are plain calendar dates at midnight UTC', () => {
  assert.equal(parseDate('2026-12-10').toISOString(), '2026-12-10T00:00:00.000Z')
  assert.equal(diffDays(parseDate('2026-12-10'), parseDate('2026-12-12')), 2)
})

test('a nightly price is price times nights', () => {
  const price = calculatePrice(
    { price: 5000, pricingPeriod: 'night' },
    parseDate('2026-12-10'),
    parseDate('2026-12-12')
  )
  assert.deepEqual(price, {
    nights: 2,
    units: 2,
    unitPrice: 5000,
    pricingPeriod: 'night',
    totalAmount: 10000,
  })
})

test('a monthly price counts every started 30 days as a month', () => {
  const monthly = { price: 20000, pricingPeriod: 'month' }

  assert.equal(calculatePrice(monthly, parseDate('2026-12-01'), parseDate('2026-12-11')).totalAmount, 20000) // 10 nights
  assert.equal(calculatePrice(monthly, parseDate('2026-12-01'), parseDate('2026-12-31')).totalAmount, 20000) // 30 nights
  assert.equal(calculatePrice(monthly, parseDate('2026-12-01'), parseDate('2027-01-15')).totalAmount, 40000) // 45 nights
})