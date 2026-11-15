import { DataTypes } from 'sequelize';
import { db } from '../../common/config/database.js';

export const Branch = db.define(
  'Branch',
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    name: {
      type: DataTypes.STRING(100),
      allowNull: false
    },
    latitude: {
      type: DataTypes.DOUBLE,
      allowNull: false,
      validate: { min: -90, max: 90 }
    },
    longitude: {
      type: DataTypes.DOUBLE,
      allowNull: false,
      validate: { min: -180, max: 180 }
    },
    radiusMeters: {
      type: DataTypes.INTEGER,
      defaultValue: 250,
      validate: { min: 10 }
    }
  },
  {
    tableName: 'branches',
    timestamps: true
  }
);