import Joi from 'joi';

export const createEmployeeSchema = Joi.object({
  name: Joi.string().trim().min(2).max(100).required(),
  phone: Joi.string().trim().pattern(/^01[0125][0-9]{8}$/).required().messages({
    'string.pattern.base': 'Phone must be a valid 11-digit Egyptian mobile number'
  }),
  password: Joi.string().min(6).max(50).default('123456'),
  branchId: Joi.number().integer().positive().required(),
  baseSalary: Joi.number().min(0).default(5000),
  role: Joi.string().valid('EMPLOYEE', 'ADMIN').default('EMPLOYEE')
});