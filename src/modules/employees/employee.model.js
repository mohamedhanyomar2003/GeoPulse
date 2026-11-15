import { DataTypes } from 'sequelize';
import bcrypt from 'bcryptjs';
import { db } from '../../common/config/database.js';
import { ROLES } from '../../common/config/constants.js';

export const Employee = db.define(
    'Employee',
    {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true
        },
        name: {
            type: DataTypes.STRING(150),
            allowNull: false
        },
        phone: {
            type: DataTypes.STRING(20),
            allowNull: false,
            unique: true
        },
        password: {
            type: DataTypes.STRING(255),
            allowNull: false
        },
        role: {
            type: DataTypes.ENUM(...Object.values(ROLES)),
            defaultValue: ROLES.EMPLOYEE
        },
        branchId: {
            type: DataTypes.INTEGER,
            allowNull: true
        },
        baseSalary: {
            type: DataTypes.DECIMAL(10, 2),
            defaultValue: 0.0
        },
        isActive: {
            type: DataTypes.BOOLEAN,
            defaultValue: true
        }
    },
    {
        tableName: 'employees',
        timestamps: true,
        validate: {
          employeeMustHaveBranch() {
        if (this.role === ROLES.EMPLOYEE && !this.branchId) {
          throw new Error('Employee must be assigned to a branch.');}
      }
    },
        hooks: {
            beforeCreate: async (employee) => {
                if (employee.password) {
                    employee.password = await bcrypt.hash(employee.password, 12);
                }
            },
            beforeUpdate: async (employee) => {
                if (employee.changed('password')) {
                    employee.password = await bcrypt.hash(employee.password, 12);
                }
            }
        }
    }
);

Employee.prototype.toJSON = function () {
  const values = { ...this.get() };
  delete values.password;
  return values;
};