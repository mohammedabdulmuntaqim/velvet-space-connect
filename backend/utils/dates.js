// Booking dates are plain calendar dates like "2026-12-25".
// We store them as midnight UTC, and "today" means today in India (IST, UTC+5:30).
const IST_OFFSET_MS = 5.5 * 60 * 60 * 1000
const DAY_MS = 24 * 60 * 60 * 1000

// "2026-12-25" -> Date (midnight UTC)
export const parseDate = (text) => new Date(`${text}T00:00:00.000Z`)

// The current Indian clock time, written as a UTC Date so it can be compared with stored dates
export const nowIST = () => new Date(Date.now() + IST_OFFSET_MS)

// Today's date in India, at midnight
export function todayIST() {
  const d = nowIST()
  return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()))
}

export const diffDays = (from, to) => Math.round((to - from) / DAY_MS)