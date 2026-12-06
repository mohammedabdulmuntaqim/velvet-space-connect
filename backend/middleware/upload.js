import multer from 'multer'
import AppError from '../utils/AppError.js'
import { MAX_IMAGES } from '../utils/constants.js'

const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp']

export const uploadImages = multer({
  storage: multer.memoryStorage(), // keep the file in memory, then send it to Cloudinary
  limits: { fileSize: 10 * 1024 * 1024, files: MAX_IMAGES }, // 10 MB each
  fileFilter: (req, file, cb) => {
    if (!ALLOWED_TYPES.includes(file.mimetype)) {
      return cb(new AppError('Only JPG, PNG or WebP images are allowed', 400, 'INVALID_FILE'))
    }
    cb(null, true)
  },
}).array('images', MAX_IMAGES) // the form field must be named "images"