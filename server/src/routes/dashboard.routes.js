import { Router } from 'express'
import { devAuth } from '../middleware/devAuth.js'
import * as controller from '../controllers/dashboard.controller.js'

const router = Router()

router.use(devAuth)
router.get('/', controller.getDashboard)

export default router
