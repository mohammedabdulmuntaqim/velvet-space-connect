import { Router } from 'express'
import { getWishlist, getWishlistIds, add, remove } from '../controllers/wishlistController.js'
import { protect, authorizeRoles } from '../middleware/auth.js'

const router = Router()

router.use(protect, authorizeRoles('customer'))

router.get('/', getWishlist)
router.get('/ids', getWishlistIds)
router.post('/:propertyId', add)
router.delete('/:propertyId', remove)

export default router