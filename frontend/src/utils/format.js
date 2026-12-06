import { CATEGORY_MAP } from './constants'

export const formatPrice = (amount) => `₹${Number(amount).toLocaleString('en-IN')}`

export const categoryLabel = (key) => CATEGORY_MAP[key]?.singular || key

// "2026-12-25" -> "25 Dec 2026". Booking dates are plain calendar dates, so there is no time zone shift.
export const formatDate = (text) =>
  new Date(`${text}T00:00:00Z`).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  })

const UNIT = { night: 'night', day: 'day', month: 'month' }

// unitText('night', 2) -> "nights"
export const unitText = (period, count) => `${UNIT[period] || period}${count === 1 ? '' : 's'}`

// "2026-11-28T10:00:00Z" -> "5 min ago"
export function timeAgo(date) {
  const seconds = Math.round((Date.now() - new Date(date).getTime()) / 1000)
  if (seconds < 60) return 'Just now'

  const minutes = Math.floor(seconds / 60)
  if (minutes < 60) return `${minutes} min ago`

  const hours = Math.floor(minutes / 60)
  if (hours < 24) return `${hours} ${hours === 1 ? 'hour' : 'hours'} ago`

  const days = Math.floor(hours / 24)
  if (days < 7) return `${days} ${days === 1 ? 'day' : 'days'} ago`

  return new Date(date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
}

// "2026-11-28T10:00:00Z" -> "28 Nov 2026"   (for a time stamp, such as when an account was created)
export const formatDay = (date) =>
  new Date(date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })