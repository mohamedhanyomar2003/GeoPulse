import { Router } from 'express';
import { getTodayStatus, checkIn, checkOut, getMyHistory,getAllAttendanceAdmin,getDailySummaryAdmin,updateAttendanceAdmin,bulkCreateAttendanceAdmin } from './attendance.controller.js';
import { punchSchema, historyQuerySchema,adminAttendanceQuerySchema,adminUpdateAttendanceSchema,bulkAttendanceSchema } from './attendance.validation.js';
import { protect } from '../../common/middlewares/auth.middleware.js';
import { restrictTo } from '../../common/middlewares/role.middleware.js';
import { validate } from '../../common/middlewares/validate.middleware.js';
import { ROLES } from '../../common/config/constants.js';

const router = Router();

// All attendance punching routes require an authenticated EMPLOYEE
router.use(protect);

router.get('/today',restrictTo(ROLES.EMPLOYEE), getTodayStatus);
router.post('/check-in',restrictTo(ROLES.EMPLOYEE), validate(punchSchema), checkIn);
router.post('/check-out',restrictTo(ROLES.EMPLOYEE), validate(punchSchema), checkOut);
router.get('/my-history',restrictTo(ROLES.EMPLOYEE), validate(historyQuerySchema, 'query'), getMyHistory);

router.get('/admin/all', restrictTo(ROLES.ADMIN), validate(adminAttendanceQuerySchema, 'query'), getAllAttendanceAdmin);
router.get('/admin/daily-summary', restrictTo(ROLES.ADMIN), validate(adminAttendanceQuerySchema, 'query'), getDailySummaryAdmin);
router.patch('/admin/:id', restrictTo(ROLES.ADMIN), validate(adminUpdateAttendanceSchema), updateAttendanceAdmin);
router.post('/admin/bulk', restrictTo(ROLES.ADMIN), validate(bulkAttendanceSchema), bulkCreateAttendanceAdmin);

export default router;