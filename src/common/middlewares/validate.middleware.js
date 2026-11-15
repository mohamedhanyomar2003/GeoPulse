import { AppError } from '../utils/appError.js';

export const validate = (schema, source = 'body') => (req, res, next) => {
    const { error, value } = schema.validate(req[source], {
        abortEarly: false,
        stripUnknown: true
    });

    if (error) {
        const errorDetails = error.details.map((d) => d.message.replace(/['"]/g, ''));
        return next(new AppError('Validation failed for the provided input', 422, errorDetails));
    }

    if (source === 'query') {
        Object.assign(req.query, value);
    } else {
        req[source] = value;
    }
    next();
};