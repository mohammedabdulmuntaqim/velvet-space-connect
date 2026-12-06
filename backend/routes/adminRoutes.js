import { Router } from 'express'
import {
  stats, users, userStatus, properties, propertyDetail, bookings, reviews, deleteReview,
} from '../controllers/adminController.js'
import { protect, authorizeRoles } from '../middleware/auth.js'
import { validate } from '../middleware/validate.js'
import { userStatusSchema } from '../validators/adminValidators.js'

const router = Router()

// Every route here needs a login AND the admin role, checked on the server
router.use(protect, authorizeRoles('admin'))

router.get('/stats', stats)

router.get('/users', users)
router.patch('/users/:id/status', validate(userStatusSchema), userStatus)

// Approving, rejecting and removing a listing use the existing routes:
//   PATCH /api/properties/:id/status   and   DELETE /api/properties/:id
router.get('/properties', properties)
router.get('/properties/:id', propertyDetail)

router.get('/bookings', bookings)

router.get('/reviews', reviews)
router.delete('/reviews/:id', deleteReview)

export default router