import api from './api'

export const registerRequest = (data) => api.post('/auth/register', data).then((res) => res.data)
export const verifyEmailRequest = (data) => api.post('/auth/verify-email', data).then((res) => res.data)
export const resendOtpRequest = (email) => api.post('/auth/resend-otp', { email }).then((res) => res.data)
export const loginRequest = (data) => api.post('/auth/login', data).then((res) => res.data)
export const logoutRequest = () => api.post('/auth/logout').then((res) => res.data)
export const getMeRequest = () => api.get('/auth/me').then((res) => res.data)

export const forgotPasswordRequest = (email) =>
  api.post('/auth/forgot-password', { email }).then((res) => res.data)
export const resetPasswordRequest = (data) =>
  api.post('/auth/reset-password', data).then((res) => res.data)
export const updateProfileRequest = (data) => api.patch('/auth/profile', data).then((res) => res.data)