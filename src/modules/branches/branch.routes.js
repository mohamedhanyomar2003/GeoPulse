import { Router } from 'express';
import { validate } from '../../common/middlewares/validate.middleware.js';
import { ROLES } from '../../common/config/constants.js';
import { restrictTo } from '../../common/middlewares/role.middleware.js';
import { protect } from '../../common/middlewares/auth.middleware.js';
import {
  createBranchSchema,
  updateBranchSchema,
  branchIdParamSchema
} from './branch.validation.js';
import {
  createBranch,
  getAllBranches,
  updateBranch
} from './branch.controller.js';

const router = Router();

// All branch routes require authentication
router.use(protect);

// GET /api/branches - Accessible by authenticated users (Admin & Employees)
router.get('/', getAllBranches);

// POST /api/branches - Admin only
router.post(
  '/',
  restrictTo(ROLES.ADMIN),
  validate(createBranchSchema),
  createBranch
);

// PATCH /api/branches/:id - Admin only
router.patch(
  '/:id',
  restrictTo(ROLES.ADMIN),
  validate(branchIdParamSchema, 'params'),
  validate(updateBranchSchema),
  updateBranch
);

export default router;