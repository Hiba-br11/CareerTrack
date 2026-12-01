import { Router } from 'express'
import { devAuth } from '../middleware/devAuth.js'
import * as controller from '../controllers/reminders.controller.js'

const router = Router()
router.use(devAuth)
router.get('/', controller.getReminders)

export default router
