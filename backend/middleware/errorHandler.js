import AppError from '../utils/AppError.js'
import { MAX_IMAGES } from '../utils/constants.js'

export const notFound = (req, res) => {
  res.status(404).json({ success: false, message: `Route not found: ${req.originalUrl}` })
}

export const errorHandler = (err, req, res, next) => {
  let statusCode = err.statusCode || 500
  let message = err.message || 'Server error'
  let code = err instanceof AppError ? err.code : undefined

  if (err.name === 'TokenExpiredError') {
    statusCode = 401
    message = 'Access token expired'
    code = 'TOKEN_EXPIRED'
  } else if (err.name === 'JsonWebTokenError') {
    statusCode = 401
    message = 'Invalid token. Please log in again.'
    code = 'INVALID_TOKEN'
  }

  if (err.name === 'MulterError') {
    statusCode = 400
    code = 'UPLOAD_ERROR'
    if (err.code === 'LIMIT_FILE_SIZE') message = 'Each image must be under 10 MB'
    else if (err.code === 'LIMIT_FILE_COUNT') message = `You can upload up to ${MAX_IMAGES} images`
    else if (err.code === 'LIMIT_UNEXPECTED_FILE') message = `Upload images using the field name "images" (max ${MAX_IMAGES})`
  }

  if (err.name === 'ZodError') {
    statusCode = 400
    message = err.issues?.[0]?.message || 'Invalid request'
  }
  if (err.name === 'ValidationError') {
    statusCode = 400
    message = Object.values(err.errors)[0]?.message || 'Invalid data'
  }
  if (err.code === 11000) {
    statusCode = 409
    message = 'Duplicate value: this record already exists'
  }
  if (err.name === 'CastError') {
    statusCode = 400
    message = 'Invalid ID format'
  }

  if (statusCode === 500) console.error(err)

  res.status(statusCode).json({
    success: false,
    message: statusCode === 500 && process.env.NODE_ENV === 'production' ? 'Server error' : message,
    code,
  })
}