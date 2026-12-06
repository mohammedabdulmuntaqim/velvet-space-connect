import { getCountries, getCountryCallingCode, parsePhoneNumberFromString } from 'libphonenumber-js'

const regionNames = new Intl.DisplayNames(['en'], { type: 'region' })

function nameOf(code) {
  try {
    return regionNames.of(code) || code
  } catch {
    return code
  }
}

// Every country: India first, then A to Z.
// Example item: { code: 'IN', name: 'India', dial: '+91', label: 'India (+91)' }
export const COUNTRIES = (() => {
  const list = getCountries().map((code) => {
    const name = nameOf(code)
    const dial = `+${getCountryCallingCode(code)}`
    return { code, name, dial, label: `${name} (${dial})` }
  })
  list.sort((a, b) => a.name.localeCompare(b.name))

  const india = list.find((c) => c.code === 'IN')
  return [india, ...list.filter((c) => c.code !== 'IN')]
})()

// Which country does a parsed number belong to?
export function countryOfNumber(parsed, fallback = 'IN') {
  if (parsed.country) return parsed.country
  return COUNTRIES.find((c) => c.dial === `+${parsed.countryCallingCode}`)?.code || fallback
}

// "+919566525222" -> { country: 'IN', national: '9566525222' }
export function splitPhone(value, fallback = 'IN') {
  const parsed = value ? parsePhoneNumberFromString(value) : undefined

  if (!parsed) {
    // Empty or half-typed: keep the digits after the country code
    const code = `+${getCountryCallingCode(fallback)}`
    const text = String(value || '')
    const rest = text.startsWith(code) ? text.slice(code.length) : text
    return { country: fallback, national: rest.replace(/\D/g, '') }
  }

  return { country: countryOfNumber(parsed, fallback), national: parsed.nationalNumber }
}

// ('IN', '9566525222') -> "+919566525222"   (empty text gives "")
export function toE164(country, national) {
  const digits = String(national || '').replace(/\D/g, '')
  if (!digits) return ''

  const parsed = parsePhoneNumberFromString(digits, country)
  return parsed ? parsed.number : `+${getCountryCallingCode(country)}${digits}`
}

// Is this a real, valid number for its country?
export function isValidPhone(value) {
  const parsed = parsePhoneNumberFromString(value || '')
  return !!parsed && parsed.isValid()
}

// "+919566525222" -> "+91 9566525222"
// This is how a saved number is SHOWN on a page (for example the Phase 7 Contact card).
// The database keeps "+919566525222", and Call and WhatsApp links use that clean form.
export function formatPhone(value) {
  const parsed = parsePhoneNumberFromString(value || '')
  return parsed ? `+${parsed.countryCallingCode} ${parsed.nationalNumber}` : value || ''
}