import { test } from 'node:test'
import assert from 'node:assert/strict'
import { phoneSchema } from '../validators/authValidators.js'
import { isGoogleMapsLink } from '../utils/mapsLink.js'

test('a valid Indian number is saved in the standard form', () => {
  assert.equal(phoneSchema.parse('8123456789'), '+918123456789')
  assert.equal(phoneSchema.parse('+91 8123456789'), '+918123456789')
})

test('a number from another country keeps its own code', () => {
  assert.equal(phoneSchema.parse('+44 7400 123456'), '+447400123456')
})

test('bad phone numbers are rejected', () => {
  assert.equal(phoneSchema.safeParse('12345').success, false)
  assert.equal(phoneSchema.safeParse('0000000000').success, false)
  assert.equal(phoneSchema.safeParse('abc').success, false)
})

test('real Google Maps links are accepted', () => {
  assert.equal(isGoogleMapsLink('https://maps.app.goo.gl/qWspN2cJwvkUn5iJ7'), true)
  assert.equal(isGoogleMapsLink('https://www.google.com/maps/place/Hyderabad'), true)
})

test('anything else is rejected', () => {
  assert.equal(isGoogleMapsLink('http://maps.app.goo.gl/abc'), false) // not https
  assert.equal(isGoogleMapsLink('https://evil.com/maps'), false)
  assert.equal(isGoogleMapsLink('javascript:alert(1)'), false)
  assert.equal(isGoogleMapsLink('https://maps.app.goo.gl@evil.com/x'), false) // a disguised address
  assert.equal(isGoogleMapsLink('https://www.google.com/url?q=https://evil.com'), false)
  assert.equal(isGoogleMapsLink('not a link'), false)
})