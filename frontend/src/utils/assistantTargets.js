const ROLE_WORD = { customer: 'customers', owner: 'owners', admin: 'admins' }

// Where each page key from the server really goes. Login and role checks happen here.
const PAGES = {
  home: { path: '/' },
  explore: { path: '/explore' },
  trending: { path: '/trending' },
  about: { path: '/about' },
  contact: { path: '/contact' },
  privacy: { path: '/privacy' },
  terms: { path: '/terms' },
  login: { path: '/login' },
  register: { path: '/register' },
  notifications: { path: '/notifications', login: true },
  profile: { path: '/profile', login: true },
  my_bookings: { path: '/my-bookings', roles: ['customer'] },
  wishlist: { path: '/wishlist', roles: ['customer'] },
  owner_dashboard: { path: '/owner/dashboard', roles: ['owner'] },
  owner_bookings: { path: '/owner/bookings', roles: ['owner'] },
  add_property: { path: '/owner/properties/new', roles: ['owner'] },
  admin: { path: '/admin', roles: ['admin'] },
}

// "bookings" and "dashboard" mean different pages for different people
function byRole(key, user) {
  if (key === 'bookings') return user?.role === 'owner' ? 'owner_bookings' : 'my_bookings'
  if (key === 'dashboard') {
    if (user?.role === 'owner') return 'owner_dashboard'
    if (user?.role === 'admin') return 'admin'
    return 'my_bookings'
  }
  return key
}

// Returns { path, after?, message? } to go somewhere, or { message } to just answer
export function resolveTarget(key, user) {
  const real = byRole(key, user)
  const page = PAGES[real]

  if (!page) return { message: "I can't open that page." }

  if ((real === 'login' || real === 'register') && user) {
    return { message: 'You are already logged in.' }
  }

  if ((page.login || page.roles) && !user) {
    // A visitor: go to Login, then come back to the page they asked for
    return { path: '/login', after: page.path, message: 'Please log in first. Opening the login page.' }
  }

  if (page.roles && !page.roles.includes(user.role)) {
    return { message: `That page is only for ${ROLE_WORD[page.roles[0]]}.` }
  }

  return { path: page.path }
}

// A search path from the server is used only if it points inside Explore or a type page
export const isSafeSearchPath = (path) =>
  typeof path === 'string' &&
  (path === '/explore' || path.startsWith('/explore?') || /^\/category\/[a-z-]+$/.test(path))