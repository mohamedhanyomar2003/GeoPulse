import Joi from 'joi';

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