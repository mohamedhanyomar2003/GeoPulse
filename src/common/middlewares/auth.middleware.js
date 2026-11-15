import jwt from 'jsonwebtoken';
import { AppError } from '../utils/appError.js';
import { Employee, Branch } from '../config/models.js';

export const protect = async (req, res, next) => {
  try {
    // 1. Extract token from Authorization header
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return next(new AppError('Authentication required. Please provide a valid Bearer token.', 401));
    }

    const token = authHeader.split(' ')[1];

    // 2. Verify token signature and expiration
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // 3. Fetch fresh user state from DB (ensures instant revocation if deactivated)
    const employee = await Employee.findByPk(decoded.id, {
      include: [
        {
          model: Branch,
          as: 'branch',
          attributes: ['id', 'name', 'latitude', 'longitude', 'radiusMeters']
        }
      ]
    });

    if (!employee) {
      return next(new AppError('The user belonging to this token no longer exists.', 401));
    }

    if (!employee.isActive) {
      return next(new AppError('Your account has been suspended. Please contact administration.', 403));
    }

    // 4. Attach authenticated user (with branch geofence data) to request object
    req.user = employee;
    next();
  } catch (error) {
    return next(new AppError('Invalid or expired authentication token.', 401));
  }
};