import api from './api'

export const askAssistant = (data) => api.post('/ai/assistant', data).then((r) => r.data)
export const searchByText = (query) => api.post('/ai/search', { query }).then((r) => r.data)
export const writeDescription = (data) => api.post('/ai/description', data).then((r) => r.data)
export const getRecommendations = () => api.get('/ai/recommendations').then((r) => r.data)