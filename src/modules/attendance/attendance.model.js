import { DataTypes } from 'sequelize';
import { db } from '../../common/config/database.js';
import { DAY_VALUES } from '../../common/config/constants.js';

export const Attendance = db.define(
  'Attendance',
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
    date: {
      type: DataTypes.DATEONLY, // YYYY-MM-DD
      allowNull: false
    },
    checkInTime: {
      type: DataTypes.DATE,
      allowNull: false
    },
    checkOutTime: {
      type: DataTypes.DATE,
      allowNull: true
    },
    checkInLat: {
      type: DataTypes.DOUBLE,
      allowNull: false
    },
    checkInLng: {
      type: DataTypes.DOUBLE,
      allowNull: false
    },
    checkOutLat: {
      type: DataTypes.DOUBLE,
      allowNull: true
    },
    checkOutLng: {
      type: DataTypes.DOUBLE,
      allowNull: true
    },
    workHours: {
      type: DataTypes.FLOAT,
      defaultValue: 0.0
    },
    dayValue: {
      type: DataTypes.FLOAT,
      defaultValue: DAY_VALUES.FULL,
      validate: { isIn: [Object.values(DAY_VALUES)] }
    },
    checkInNotes: {
      type: DataTypes.STRING(255),
      allowNull: true
    },
    checkOutNotes: {
      type: DataTypes.STRING(255),
      allowNull: true
    },
    adminComment: {
      type: DataTypes.STRING(255),
      allowNull: true
    }
  },
  {
    tableName: 'attendances',
    timestamps: true,
    indexes: [
      {
        unique: true,
        fields: ['employeeId', 'date'],
        name: 'unique_employee_daily_attendance'
      }
    ]
  }
);