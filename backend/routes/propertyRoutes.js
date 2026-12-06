import { Router } from 'express'
import {
  createProperty, updateProperty, setPropertyActive, deleteProperty, getMyProperties,
  getMyProperty, setPropertyStatus, listProperties, getProperty,
} from '../controllers/propertyController.js'
import { protect, authorizeRoles } from '../middleware/auth.js'
import { validate } from '../middleware/validate.js'
import { uploadImages } from '../middleware/upload.js'
import {
  createPropertySchema, updatePropertySchema, activeSchema, statusSchema,
} from '../validators/propertyValidators.js'

const router = Router()

// Public
router.get('/', listProperties)

// Owner routes. They MUST come before '/:id', or "mine" would be read as an id.
router.get('/mine', protect, authorizeRoles('owner'), getMyProperties)
router.get('/mine/:id', protect, authorizeRoles('owner'), getMyProperty)

router.get('/:id', getProperty)

// Order matters: who are you, then the right role, then read files, then validate text fields
router.post('/', protect, authorizeRoles('owner'), uploadImages, validate(createPropertySchema), createProperty)
router.put('/:id', protect, authorizeRoles('owner'), uploadImages, validate(updatePropertySchema), updateProperty)
router.patch('/:id/active', protect, authorizeRoles('owner'), validate(activeSchema), setPropertyActive)
router.patch('/:id/status', protect, authorizeRoles('admin'), validate(statusSchema), setPropertyStatus)
router.delete('/:id', protect, authorizeRoles('owner', 'admin'), deleteProperty)

export default router