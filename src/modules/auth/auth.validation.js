import Joi from 'joi';

export const loginSchema = Joi.object({
  phone: Joi.string()
    .trim()
    .pattern(/^01[0125][0-9]{8}$/)
    .required()
    .messages({
      'string.pattern.base': 'Phone number must be a valid 11-digit Egyptian mobile number starting with 01',
      'any.required': 'Phone number is required'
    }),
  password: Joi.string().min(6).required().messages({
    'string.min': 'Password must be at least 6 characters long',
    'any.required': 'Password is required'
  })
});