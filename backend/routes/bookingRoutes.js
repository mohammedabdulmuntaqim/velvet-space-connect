import { Router } from 'express'
import {
  quote, create, listMine, listForOwner, stats, getOne, accept, reject, cancel,
} from '../controllers/bookingController.js'
import { protect, authorizeRoles } from '../middleware/auth.js'
import { validate } from '../middleware/validate.js'
import { quoteLimiter } from '../middleware/rateLimiters.js'
import {
  quoteSchema, createBookingSchema, acceptSchema, reasonSchema,
} from '../validators/bookingValidators.js'

const router = Router()

// Public: visitors can see a price before they log in
router.post('/quote', quoteLimiter, validate(quoteSchema), quote)

// Everything below needs a login
router.use(protect)

router.post('/', authorizeRoles('customer'), validate(createBookingSchema), create)
router.get('/mine', authorizeRoles('customer'), listMine)

// These must come BEFORE '/:id', or "owner" would be read as an id
router.get('/owner', authorizeRoles('owner'), listForOwner)
router.get('/owner/stats', authorizeRoles('owner'), stats)

router.get('/:id', getOne) // only the booking's own customer or owner
router.patch('/:id/accept', authorizeRoles('owner'), validate(acceptSchema), accept)
router.patch('/:id/reject', authorizeRoles('owner'), validate(reasonSchema), reject)
router.patch('/:id/cancel', validate(reasonSchema), cancel) // customer or owner, checked in the service

export default router