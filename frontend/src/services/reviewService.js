import api from './api'

export const createReview = (data) => api.post('/reviews', data).then((r) => r.data)
export const getPropertyReviews = (propertyId) =>
  api.get(`/reviews/property/${propertyId}`).then((r) => r.data)