import { Router } from 'express'
import { list, unreadCount, readOne, readAll } from '../controllers/notificationController.js'
import { protect } from '../middleware/auth.js'

const router = Router()

router.use(protect) // every logged-in role has notifications

router.get('/', list)
router.get('/unread-count', unreadCount)
router.patch('/read-all', readAll)
router.patch('/:id/read', readOne)

export default router