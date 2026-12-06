import api from './api'

// Public: price and availability for chosen dates
export const quoteStay = (data) => api.post('/bookings/quote', data).then((r) => r.data)

// Customer
export const createBooking = (data) => api.post('/bookings', data).then((r) => r.data)
export const getMyBookings = () => api.get('/bookings/mine').then((r) => r.data)

// Owner (used in Phase 6C)
export const getOwnerBookings = () => api.get('/bookings/owner').then((r) => r.data)
export const getOwnerStats = () => api.get('/bookings/owner/stats').then((r) => r.data)
export const acceptBooking = (id, data) => api.patch(`/bookings/${id}/accept`, data).then((r) => r.data)
export const rejectBooking = (id, reason) => api.patch(`/bookings/${id}/reject`, { reason }).then((r) => r.data)

// Both roles
export const getBooking = (id) => api.get(`/bookings/${id}`).then((r) => r.data)
export const cancelBooking = (id, reason) => api.patch(`/bookings/${id}/cancel`, { reason }).then((r) => r.data)