import { Router } from 'express'
import { send } from '../controllers/contactController.js'
import { validate } from '../middleware/validate.js'
import { contactLimiter } from '../middleware/rateLimiters.js'
import { contactSchema } from '../validators/contactValidators.js'

const router = Router()

router.post('/', contactLimiter, validate(contactSchema), send)

export default router