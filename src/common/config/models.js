import { Branch } from '../../modules/branches/branch.model.js';
import { Employee } from '../../modules/employees/employee.model.js';
import { Attendance } from '../../modules/attendance/attendance.model.js';
import { MonthlyPayroll } from '../../modules/payroll/payroll.model.js';
import { ROLES } from './constants.js';

export const initAssociations = () => {
  Branch.hasMany(Employee, { foreignKey: 'branchId', as: 'employees', onDelete: 'RESTRICT', onUpdate: 'CASCADE' });
  Employee.belongsTo(Branch, { foreignKey: 'branchId', as: 'branch' });

  Employee.hasMany(Attendance, { foreignKey: 'employeeId', as: 'attendances', onDelete: 'RESTRICT', onUpdate: 'CASCADE' });
  Attendance.belongsTo(Employee, { foreignKey: 'employeeId', as: 'employee' });

  Employee.hasMany(MonthlyPayroll, { foreignKey: 'employeeId', as: 'payrolls', onDelete: 'RESTRICT', onUpdate: 'CASCADE' });
  MonthlyPayroll.belongsTo(Employee, { foreignKey: 'employeeId', as: 'employee' });
};

export const bootstrapAdmin = async () => {
  try {
    const adminExists = await Employee.findOne({ where: { role: ROLES.ADMIN } });
    if (!adminExists) {
      const phone = process.env.INITIAL_ADMIN_PHONE;
      const password = process.env.INITIAL_ADMIN_PASSWORD;

      if (phone && password) {
        await Employee.create({
          name: 'DR Ahmed Abu Elhoda',
          phone,
          password,
          role: ROLES.ADMIN,
          baseSalary: 0,
          isActive: true
        });
        console.log('🛡️ Initial Admin account bootstrapped successfully.');
      }
    }
  } catch (error) {
    console.error('❌ Admin bootstrap error:', error.message);
  }
};

export { Branch, Employee, Attendance, MonthlyPayroll };