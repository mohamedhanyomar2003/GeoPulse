import { Router } from 'express';
import { getTodayStatus, checkIn, checkOut, getMyHistory } from './attendance.controller.js';
import { punchSchema, historyQuerySchema } from './attendance.validation.js';
import { protect } from '../../common/middlewares/auth.middleware.js';
import { restrictTo } from '../../common/middlewares/role.middleware.js';
import { validate } from '../../common/middlewares/validate.middleware.js';
import { ROLES } from '../../common/config/constants.js';

const router = Router();

// All attendance punching routes require an authenticated EMPLOYEE
router.use(protect, restrictTo(ROLES.EMPLOYEE));

router.get('/today', getTodayStatus);
router.post('/check-in', validate(punchSchema), checkIn);
router.post('/check-out', validate(punchSchema), checkOut);
router.get('/my-history', validate(historyQuerySchema, 'query'), getMyHistory);

export default router;