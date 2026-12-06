import 'dotenv/config'

const API = process.env.API_URL || 'http://localhost:5000/api'
const FAKE_ID = '000000000000000000000000' // a valid-looking id that does not exist
const TEST_PASSWORD = 'Test@12345'

async function login(email, password) {
  const response = await fetch(`${API}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  })

  if (!response.ok) {
    throw new Error(
      `Could not log in as ${email} (status ${response.status}). Did you run "npm run seed:test" and "npm run seed:admin", and is the backend running?`
    )
  }
  // Keep the cookies, so we can send them back like a browser does
  return response.headers.getSetCookie().map((cookie) => cookie.split(';')[0]).join('; ')
}

async function call(method, path, { cookie, body } = {}) {
  const response = await fetch(`${API}${path}`, {
    method,
    headers: { 'Content-Type': 'application/json', ...(cookie ? { Cookie: cookie } : {}) },
    body: body === undefined ? undefined : JSON.stringify(body),
  })

  let json = null
  try {
    json = await response.json()
  } catch {
    // some answers have no body
  }
  return { status: response.status, json }
}

let failed = 0
let total = 0

function record(label, ok, detail = '') {
  total += 1
  if (!ok) failed += 1
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${label}${detail ? `   (${detail})` : ''}`)
}

// Each check: [method, path, allowed statuses, body]
async function run(group, cookie, checks) {
  console.log(`\n== ${group} ==`)
  for (const [method, path, expected, body] of checks) {
    const { status } = await call(method, path, { cookie, body })
    record(`${method} ${path}`, expected.includes(status), `got ${status}, expected ${expected.join(' or ')}`)
  }
}

const VISITOR = [
  ['GET', '/health', [200]],
  ['GET', '/properties', [200]],
  ['GET', `/properties/${FAKE_ID}`, [404]],
  ['GET', `/reviews/property/${FAKE_ID}`, [200]],
  ['POST', '/bookings/quote', [400], {}],
  ['POST', '/ai/assistant', [200], { message: 'Open villas' }],
  ['POST', '/ai/search', [200], { query: 'villa in Goa' }],
  ['GET', '/auth/me', [401]],
  ['GET', '/bookings/mine', [401]],
  ['GET', '/bookings/owner', [401]],
  ['GET', '/wishlist', [401]],
  ['GET', '/notifications', [401]],
  ['GET', '/properties/mine', [401]],
  ['GET', '/admin/stats', [401]],
  ['GET', '/ai/recommendations', [401]],
  ['POST', '/ai/description', [401], { details: 'A farmhouse with a pool' }],
  ['POST', '/properties', [401]],
  ['PATCH', `/properties/${FAKE_ID}/status`, [401], { status: 'approved' }],
  ['DELETE', `/properties/${FAKE_ID}`, [401]],
  ['POST', '/reviews', [401], {}],
]

const CUSTOMER = [
  ['GET', '/auth/me', [200]],
  ['GET', '/bookings/mine', [200]],
  ['GET', '/wishlist', [200]],
  ['GET', '/wishlist/ids', [200]],
  ['GET', '/notifications', [200]],
  ['GET', '/ai/recommendations', [200]],
  ['GET', `/bookings/${FAKE_ID}`, [404]],
  ['GET', '/bookings/owner', [403]],
  ['GET', '/bookings/owner/stats', [403]],
  ['GET', '/properties/mine', [403]],
  ['POST', '/properties', [403]],
  ['DELETE', `/properties/${FAKE_ID}`, [403]],
  ['PATCH', `/properties/${FAKE_ID}/active`, [403], { isActive: false }],
  ['PATCH', `/properties/${FAKE_ID}/status`, [403], { status: 'approved' }],
  ['PATCH', `/bookings/${FAKE_ID}/accept`, [403], {}],
  ['POST', '/ai/description', [403], { details: 'A farmhouse with a pool' }],
  ['GET', '/admin/stats', [403]],
  ['GET', '/admin/users', [403]],
  ['DELETE', `/admin/reviews/${FAKE_ID}`, [403]],
]

const OWNER = [
  ['GET', '/auth/me', [200]],
  ['GET', '/properties/mine', [200]],
  ['GET', '/bookings/owner', [200]],
  ['GET', '/bookings/owner/stats', [200]],
  ['GET', `/properties/mine/${FAKE_ID}`, [404]],
  ['GET', '/bookings/mine', [403]],
  ['POST', '/bookings', [403], {}],
  ['GET', '/wishlist', [403]],
  ['POST', `/wishlist/${FAKE_ID}`, [403]],
  ['GET', '/ai/recommendations', [403]],
  ['POST', '/reviews', [403], {}],
  ['PATCH', `/properties/${FAKE_ID}/status`, [403], { status: 'approved' }],
  ['GET', '/admin/stats', [403]],
  ['GET', '/admin/bookings', [403]],
]

const ADMIN = [
  ['GET', '/auth/me', [200]],
  ['GET', '/admin/stats', [200]],
  ['GET', '/admin/users', [200]],
  ['GET', '/admin/properties', [200]],
  ['GET', '/admin/bookings', [200]],
  ['GET', '/admin/reviews', [200]],
  ['GET', `/admin/properties/${FAKE_ID}`, [404]],
  ['PATCH', `/admin/users/${FAKE_ID}/status`, [404], { status: 'suspended' }],
  ['PATCH', `/properties/${FAKE_ID}/status`, [404], { status: 'approved' }],
  ['GET', '/bookings/mine', [403]],
  ['GET', '/bookings/owner', [403]],
  ['GET', '/properties/mine', [403]],
  ['POST', '/properties', [403]],
  ['GET', '/wishlist', [403]],
  ['GET', '/ai/recommendations', [403]],
  ['POST', '/ai/description', [403], { details: 'A farmhouse with a pool' }],
]

// Bad or hostile input. A 400 is the right answer. 500 would be a bug.
const ATTACKS = [
  ['GET', '/properties?location[$ne]=x', [200, 400]], // 200 = ignored, 400 = rejected. Both are safe.
  ['GET', '/properties?sort=foo', [400]],
  ['GET', '/properties?minPrice=abc', [400]],
  ['GET', '/properties?amenities=Jacuzzi', [400]],
  ['POST', '/auth/login', [400], { email: { $gt: '' }, password: 'x' }],
  ['POST', '/auth/register', [400], { name: 'Hack', email: 'hack@velvettest.com', password: 'Pass1234', role: 'admin' }],
  ['POST', '/bookings/quote', [400], { propertyId: 'abc', checkIn: '2030-01-01', checkOut: '2030-01-02', guests: 1 }],
]

try {
  const cookies = {
    customer: await login('customer1@velvettest.com', TEST_PASSWORD),
    owner: await login('owner1@velvettest.com', TEST_PASSWORD),
    admin: await login(process.env.ADMIN_EMAIL, process.env.ADMIN_PASSWORD),
  }

  await run('Visitor (not logged in)', undefined, VISITOR)
  await run('Customer', cookies.customer, CUSTOMER)
  await run('Owner', cookies.owner, OWNER)
  await run('Admin', cookies.admin, ADMIN)
  await run('Attacks and bad input', undefined, ATTACKS)

  // A user must not be able to promote themselves by sending extra fields
  console.log('\n== Mass assignment ==')
  const sneaky = await call('PATCH', '/auth/profile', {
    cookie: cookies.customer,
    body: { name: 'Test Customer One', role: 'admin', isDemo: true },
  })
  const me = await call('GET', '/auth/me', { cookie: cookies.customer })
  record(
    'Profile update ignores "role" and "isDemo"',
    sneaky.status === 200 && me.json?.user?.role === 'customer' && me.json?.user?.isDemo !== true,
    `status ${sneaky.status}, role ${me.json?.user?.role}`
  )
} catch (error) {
  console.error(`\n${error.message}`)
  process.exit(1)
}

console.log(`\n${total - failed} of ${total} checks passed.`)
process.exit(failed ? 1 : 0)