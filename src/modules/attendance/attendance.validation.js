import Joi from 'joi';
import { DAY_VALUES } from '../../common/config/constants.js';

export const punchSchema = Joi.object({
  latitude: Joi.number().min(-90).max(90).required().messages({
    'number.base': 'Latitude must be a valid number',
    'any.required': 'GPS latitude is required'
  }),
  longitude: Joi.number().min(-180).max(180).required().messages({
    'number.base': 'Longitude must be a valid number',
    'any.required': 'GPS longitude is required'
  }),
  notes: Joi.string().trim().max(255).allow('', null).optional()
});

export const historyQuerySchema = Joi.object({
  month: Joi.number().integer().min(1).max(12).optional(),
  year: Joi.number().integer().min(2024).max(2100).optional()
});

export const adminAttendanceQuerySchema = Joi.object({
  date: Joi.string().pattern(/^\d{4}-\d{2}-\d{2}$/).optional(),
  month: Joi.number().integer().min(1).max(12).optional(),
  year: Joi.number().integer().min(2024).max(2100).optional(),
  employeeId: Joi.number().integer().positive().optional(),
  branchId: Joi.number().integer().positive().optional()
});

export const adminUpdateAttendanceSchema = Joi.object({
  checkInTime: Joi.date().iso().optional(),
  checkOutTime: Joi.date().iso().allow(null).optional(),
  dayValue: Joi.number().valid(...Object.values(DAY_VALUES)).optional(),
  checkInNotes: Joi.string().trim().max(255).allow('', null).optional(),
  checkOutNotes: Joi.string().trim().max(255).allow('', null).optional()
}).min(1);

export const bulkAttendanceSchema = Joi.object({
  employeeId: Joi.number().integer().positive().required(),
  records: Joi.array().items(
    Joi.object({
      date: Joi.string().pattern(/^\d{4}-\d{2}-\d{2}$/).required(),
      checkInTime: Joi.date().iso().optional(),
      checkOutTime: Joi.date().iso().allow(null).optional(),
      dayValue: Joi.number().valid(...Object.values(DAY_VALUES)).default(DAY_VALUES.FULL),
      checkInNotes: Joi.string().trim().max(255).allow('', null).optional()
    })
  ).min(1).max(31).required()
});
