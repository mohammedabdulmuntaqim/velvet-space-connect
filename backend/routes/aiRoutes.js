import { Router } from 'express'
import {
  assistant, searchFromText, description, recommendations,
} from '../controllers/aiController.js'
import { protect, authorizeRoles } from '../middleware/auth.js'
import { validate } from '../middleware/validate.js'
import { aiLimiter } from '../middleware/rateLimiters.js'
import { assistantSchema, searchSchema, descriptionSchema } from '../validators/aiValidators.js'

const router = Router()

// Public: visitors can use the assistant and the sentence search
router.post('/assistant', aiLimiter, validate(assistantSchema), assistant)
router.post('/search', aiLimiter, validate(searchSchema), searchFromText)

// Owners write descriptions. Customers get recommendations.
router.post('/description', protect, authorizeRoles('owner'), aiLimiter, validate(descriptionSchema), description)
router.get('/recommendations', protect, authorizeRoles('customer'), aiLimiter, recommendations)

export default router