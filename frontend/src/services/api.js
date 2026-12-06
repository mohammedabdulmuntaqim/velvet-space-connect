import axios from 'axios'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  withCredentials: true,
})

let refreshPromise = null // shared so many failed requests trigger only ONE refresh

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const original = error.config
    const code = error.response?.data?.code

    const shouldRefresh =
      error.response?.status === 401 &&
      (code === 'TOKEN_EXPIRED' || code === 'NO_TOKEN') &&
      !original._retry &&
      !original.url.includes('/auth/refresh')

    if (!shouldRefresh) return Promise.reject(error)

    original._retry = true // never retry the same request twice

    try {
      refreshPromise ??= api.post('/auth/refresh').finally(() => {
        refreshPromise = null
      })
      await refreshPromise
      return api(original) // run the original request again
    } catch {
      window.dispatchEvent(new Event('auth:logout')) // refresh failed: user must log in
      return Promise.reject(error)
    }
  }
)

export default api