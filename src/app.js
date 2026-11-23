import { globalErrorHandler } from './common/middlewares/error.middleware.js';
import { sendsuccessResponse } from './common/utils/apiResponse.js';
import authRoutes from './modules/auth/auth.routes.js';
import attendanceRoutes from './modules/attendance/attendance.routes.js';
import path from 'path';
import { fileURLToPath } from 'url';
import branchesRoutes from './modules/branches/branch.routes.js';
import employeesRoutes from './modules/employees/employee.routes.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
export const bootstrap = (app, express) => {
    app.use(express.json());
    app.use(express.urlencoded({ extended: true }));
    app.use(express.static(path.join(__dirname, '../public')));
    app.use('/api/auth', authRoutes);
    app.use('/api/attendance',attendanceRoutes);
    app.use('/api/branches', branchesRoutes);
    app.use('/api/employees', employeesRoutes);
    app.get('/api/health', (req, res) => {
        return sendsuccessResponse(res, 'GeoPulse HR Server is running smoothly', {
            environment: process.env.NODE_ENV || 'development',
            timestamp: new Date().toISOString()
        });
    });
    app.use(globalErrorHandler);
}

