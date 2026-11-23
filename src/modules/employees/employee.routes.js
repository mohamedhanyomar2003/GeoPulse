import { Router } from 'express';
import { validate } from '../../common/middlewares/validate.middleware.js';
import { ROLES } from '../../common/config/constants.js';
import { restrictTo } from '../../common/middlewares/role.middleware.js';
import { protect } from '../../common/middlewares/auth.middleware.js';
import { createEmployeeSchema } from './employee.validation.js';
import { createEmployee, getAllEmployees } from './employee.controller.js';

const router = Router();

/// Admin access only
router.use(protect, restrictTo(ROLES.ADMIN));

router.post('/', validate(createEmployeeSchema), createEmployee);
router.get('/', getAllEmployees);

export default router;