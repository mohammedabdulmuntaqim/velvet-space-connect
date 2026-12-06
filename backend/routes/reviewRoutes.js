import { Router } from 'express'
import { create, getForProperty } from '../controllers/reviewController.js'
import { protect, authorizeRoles } from '../middleware/auth.js'
import { validate } from '../middleware/validate.js'
import { createReviewSchema } from '../validators/reviewValidators.js'

const router = Router()

router.get('/property/:propertyId', getForProperty) // public
router.post('/', protect, authorizeRoles('customer'), validate(createReviewSchema), create)

export default router