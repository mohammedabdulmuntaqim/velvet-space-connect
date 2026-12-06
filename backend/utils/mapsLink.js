const GOOGLE_HOSTS = ['google.com', 'www.google.com', 'maps.google.com', 'google.co.in', 'www.google.co.in']

// True only for real Google Maps links, for example https://maps.app.goo.gl/qWspN2cJwvkUn5iJ7
export function isGoogleMapsLink(value) {
  let url
  try {
    url = new URL(value)
  } catch {
    return false
  }

  if (url.protocol !== 'https:') return false
  if (url.username || url.password) return false // blocks tricks like https://maps.app.goo.gl@other-site.com

  const host = url.hostname.toLowerCase()
  if (host === 'maps.app.goo.gl') return true
  if (host === 'goo.gl') return url.pathname.startsWith('/maps')
  if (GOOGLE_HOSTS.includes(host)) return url.pathname.startsWith('/maps')
  return false
}