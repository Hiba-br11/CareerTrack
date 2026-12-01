import { Router } from 'express'
import { devAuth } from '../middleware/devAuth.js'
import { validate } from '../middleware/validate.js'
import * as controller from '../controllers/companies.controller.js'
import {
  companyIdParamSchema,
  createCompanySchema,
  updateCompanySchema,
} from '../validators/companies.validator.js'

const router = Router()

router.use(devAuth)

router.get('/', controller.list)
router.post('/', validate(createCompanySchema), controller.create)
router.get('/:id', validate(companyIdParamSchema, 'params'), controller.getOne)
router.patch(
  '/:id',
  validate(companyIdParamSchema, 'params'),
  validate(updateCompanySchema),
  controller.update
)
router.delete('/:id', validate(companyIdParamSchema, 'params'), controller.remove)

export default router
