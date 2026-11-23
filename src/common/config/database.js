import { Sequelize } from 'sequelize';
import 'dotenv/config';
import mySql2 from 'mysql2';
export const db = new Sequelize(
  process.env.DB_NAME,
  process.env.DB_USER,
  process.env.DB_PASSWORD,
  {
    host: process.env.DB_HOST,
    port: process.env.DB_PORT,
    dialect: process.env.DB_DIALECT,
    dialectModule: mySql2,
    dialectOptions:  process.env.NODE_ENV === 'production' ? {
        ssl: {
          require: true,
          rejectUnauthorized: false
        }
      } : {},
    logging: false,
    timezone: '+02:00',
    pool: {
      max: 10,
      min: 0,
      acquire: 30000,
      idle: 10000
    }
  }
);

export const connectDB = async () => {
  try {
    await db.authenticate();
    console.log('Database connection has been established successfully.');
  }
  catch (error) {
    console.error('Unable to connect to the database:', error.message);
    throw error;
  }
}