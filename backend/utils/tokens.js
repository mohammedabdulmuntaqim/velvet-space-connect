import jwt from 'jsonwebtoken'
import crypto from 'crypto'

const isProd = process.env.NODE_ENV === 'production'

const ACCESS_MS = 15 * 60 * 1000            // 15 minutes
export const REFRESH_MS = 7 * 24 * 60 * 60 * 1000 // 7 days

// Access token: a short-lived JWT
export const signAccessToken = (userId) =>
  jwt.sign({ id: userId }, process.env.JWT_ACCESS_SECRET, { expiresIn: '15m' })

// Refresh token: a long random string (not a JWT). Only its hash is stored.
export const generateRefreshToken = () => crypto.randomBytes(40).toString('hex')
export const hashToken = (token) => crypto.createHash('sha256').update(token).digest('hex')

// The live site forwards /api through the frontend host, so the browser sees ONE site.
// That means 'lax' works everywhere, and it is safer than 'none'.
const baseCookie = {
  httpOnly: true,
  secure: isProd, // only over https on the live site
  sameSite: 'lax',
}

export function setAuthCookies(res, accessToken, refreshToken) {
  res.cookie('accessToken', accessToken, { ...baseCookie, maxAge: ACCESS_MS })
  // path: the browser only sends the refresh token to /api/auth routes
  res.cookie('refreshToken', refreshToken, { ...baseCookie, path: '/api/auth', maxAge: REFRESH_MS })
}

export function clearAuthCookies(res) {
  res.clearCookie('accessToken', baseCookie)
  res.clearCookie('refreshToken', { ...baseCookie, path: '/api/auth' })
}