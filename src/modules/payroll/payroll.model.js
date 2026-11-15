import { DataTypes } from 'sequelize';
import { db } from '../../common/config/database.js';
import { PAYROLL_STATUS } from '../../common/config/constants.js';

export const MonthlyPayroll = db.define(
  'MonthlyPayroll',
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    employeeId: {
      type: DataTypes.INTEGER,
      allowNull: false
    },
    month: {
      type: DataTypes.INTEGER,
      allowNull: false,
      validate: { min: 1, max: 12 }
    },
    year: {
      type: DataTypes.INTEGER,
      allowNull: false
    },
    baseSalary: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false
    },
    approvedDays: {
      type: DataTypes.FLOAT,
      allowNull: false,
      defaultValue: 0
    },
    manualAddedDays: {
      type: DataTypes.FLOAT,
      defaultValue: 0.0
    },
    bonuses: {
      type: DataTypes.DECIMAL(10, 2),
      defaultValue: 0.0
    },
    deductions: {
      type: DataTypes.DECIMAL(10, 2),
      defaultValue: 0.0
    },
    netSalary: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false
    },
    status: {
      type: DataTypes.ENUM(...Object.values(PAYROLL_STATUS)),
      defaultValue: PAYROLL_STATUS.DRAFT
    },
    closedAt: {
      type: DataTypes.DATE,
      allowNull: true
    }
  },
  {
    tableName: 'monthly_payrolls',
    timestamps: true,
    indexes: [
      {
        unique: true,
        fields: ['employeeId', 'month', 'year'],
        name: 'unique_employee_monthly_payroll'
      }
    ]
  }
);