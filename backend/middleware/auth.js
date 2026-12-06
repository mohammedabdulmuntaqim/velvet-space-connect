import jwt from 'jsonwebtoken'
import User from '../models/User.js'
import AppError from '../utils/AppError.js'

export const protect = async (req, res, next) => {
  const token = req.cookies.accessToken
  if (!token) throw new AppError('Please log in to continue', 401, 'NO_TOKEN')

  // Throws TokenExpiredError / JsonWebTokenError, handled in errorHandler
  const decoded = jwt.verify(token, process.env.JWT_ACCESS_SECRET)

  const user = await User.findById(decoded.id)
  if (!user) throw new AppError('This account no longer exists', 401, 'INVALID_TOKEN')
  if (user.status === 'suspended') throw new AppError('Your account has been suspended', 403, 'SUSPENDED')

  req.user = user
  next()
}

export const authorizeRoles = (...roles) => (req, res, next) => {
  if (!roles.includes(req.user.role)) {
    throw new AppError('You do not have permission to do this', 403, 'FORBIDDEN')
  }
  next()
}