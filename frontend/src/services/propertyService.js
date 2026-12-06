import api from './api'

// Public
export const getProperties = (params) => api.get('/properties', { params }).then((r) => r.data)
export const getProperty = (id) => api.get(`/properties/${id}`).then((r) => r.data)

// Owner (images are sent inside a FormData object)
export const getMyProperties = () => api.get('/properties/mine').then((r) => r.data)
export const getMyProperty = (id) => api.get(`/properties/mine/${id}`).then((r) => r.data)
export const createProperty = (formData) => api.post('/properties', formData).then((r) => r.data)
export const updateProperty = (id, formData) => api.put(`/properties/${id}`, formData).then((r) => r.data)
export const setPropertyActive = (id, isActive) =>
  api.patch(`/properties/${id}/active`, { isActive }).then((r) => r.data)
export const deleteProperty = (id) => api.delete(`/properties/${id}`).then((r) => r.data)