import api from './api'

export const getAdminStats = () => api.get('/admin/stats').then((r) => r.data)

export const getAdminUsers = (params) => api.get('/admin/users', { params }).then((r) => r.data)
export const setUserStatus = (id, data) =>
  api.patch(`/admin/users/${id}/status`, data).then((r) => r.data)

export const getAdminProperties = (params) =>
  api.get('/admin/properties', { params }).then((r) => r.data)
export const getAdminProperty = (id) => api.get(`/admin/properties/${id}`).then((r) => r.data)

// Approve with { status: 'approved' }, reject with { status: 'rejected', rejectionReason }
export const decideProperty = (id, data) =>
  api.patch(`/properties/${id}/status`, data).then((r) => r.data)
export const deleteListing = (id) => api.delete(`/properties/${id}`).then((r) => r.data)

export const getAdminBookings = (params) => api.get('/admin/bookings', { params }).then((r) => r.data)

export const getAdminReviews = (params) => api.get('/admin/reviews', { params }).then((r) => r.data)
export const deleteReview = (id) => api.delete(`/admin/reviews/${id}`).then((r) => r.data)