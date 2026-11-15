import { globalErrorHandler } from './common/middlewares/error.middleware.js';
import { sendsuccessResponse } from './common/utils/apiResponse.js';


export const bootstrap = (app, express) => {
    app.use(express.json());
    app.use(express.urlencoded({ extended: true }));

    app.get('/api/health', (req, res) => {
        return sendsuccessResponse(res, 'GeoPulse HR Server is running smoothly', {
            environment: process.env.NODE_ENV || 'development',
            timestamp: new Date().toISOString()
        });
    });
    app.use(globalErrorHandler);
}
