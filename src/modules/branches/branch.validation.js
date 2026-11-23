import Joi from 'joi';

export const createBranchSchema = Joi.object({
  name: Joi.string().trim().min(2).max(100).required(),
  latitude: Joi.number().min(-90).max(90).required(),
  longitude: Joi.number().min(-180).max(180).required(),
  radiusMeters: Joi.number().integer().min(10).max(5000).default(250)
});

export const updateBranchSchema = Joi.object({
  name: Joi.string().trim().min(2).max(100),
  latitude: Joi.number().min(-90).max(90),
  longitude: Joi.number().min(-180).max(180),
  radiusMeters: Joi.number().integer().min(10).max(5000)
}).min(1);

export const branchIdParamSchema = Joi.object({
  id: Joi.number().integer().positive().required()
});