import Session from '../models/Session.js'
import User from '../models/User.js'
import AppError from '../utils/AppError.js'
import {
  generateRefreshToken, hashToken, signAccessToken, REFRESH_MS,
} from '../utils/tokens.js'

// Called after a successful login / email verification
export async function createSession(user, req) {
  const refreshToken = generateRefreshToken()

  await Session.create({
    user: user._id,
    tokenHash: hashToken(refreshToken),
    userAgent: req.headers['user-agent'] || 'Unknown device',
    ip: req.ip,
    expiresAt: new Date(Date.now() + REFRESH_MS),
  })

  return { accessToken: signAccessToken(user._id), refreshToken }
}

// Swap an old refresh token for a brand new one ("rotation")
export async function rotateSession(oldRefreshToken) {
  const session = await Session.findOne({ tokenHash: hashToken(oldRefreshToken) })

  if (!session || session.expiresAt < new Date()) {
    throw new AppError('Session expired. Please log in again.', 401, 'INVALID_REFRESH')
  }

  const user = await User.findById(session.user)
  if (!user || user.status === 'suspended') {
    await session.deleteOne()
    throw new AppError('Session expired. Please log in again.', 401, 'INVALID_REFRESH')
  }

  const newRefreshToken = generateRefreshToken()
  session.tokenHash = hashToken(newRefreshToken)
  session.expiresAt = new Date(Date.now() + REFRESH_MS)
  await session.save()

  return { user, accessToken: signAccessToken(user._id), refreshToken: newRefreshToken }
}

export const endSession = (refreshToken) =>
  Session.deleteOne({ tokenHash: hashToken(refreshToken) })

// Used by the admin when suspending a user (Phase 9)
export const endAllSessions = (userId) => Session.deleteMany({ user: userId })