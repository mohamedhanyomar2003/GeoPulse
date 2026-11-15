import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { Employee, Branch } from '../../common/config/models.js';
import { AppError } from '../../common/utils/appError.js';
import { sendsuccessResponse } from '../../common/utils/apiResponse.js';
export const login = async (req, res, next) => {
  const { phone, password } = req.body;

  // 1. Find employee by phone including branch details
  const employee = await Employee.findOne({
    where: { phone },
    include: [{ model: Branch, as: 'branch', attributes: ['id', 'name'] }]
  });

  // 2. Verify existence and password hash
  if (!employee || !(await bcrypt.compare(password, employee.password))) {
    return next(new AppError('Invalid phone number or password', 401));
  }

  // 3. Check if account is active
  if (!employee.isActive) {
    return next(new AppError('Your account has been suspended. Please contact administration.', 403));
  }

  // 4. Sign JWT token
  const token = jwt.sign(
    { id: employee.id, role: employee.role },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '30d' }
  );

  // 5. Return response
  return sendsuccessResponse(res, {
    token,
    user: employee
  },'Login successful', );
};

export const getMe = (req, res) => {
  return sendsuccessResponse(res, 'Authenticated user profile retrieved', {
    user: req.user
  });
};