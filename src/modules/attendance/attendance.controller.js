import { Op } from 'sequelize';
import { Attendance } from '../../common/config/models.js';
import { ATTENDANCE_STATUS, DAY_VALUES, ROLES } from '../../common/config/constants.js';
import { calculateDistanceMeters, getCairoDateString } from '../../common/utils/geoAndTime.js';
import { AppError } from '../../common/utils/appError.js';
import { sendsuccessResponse} from '../../common/utils/apiResponse.js';

// Helper to verify branch assignment & geofence radius
const verifyGeofence = (user, lat, lng) => {
  if (user.role === ROLES.ADMIN || !user.branch) {
    throw new AppError('Attendance punching is only available for employees assigned to a branch', 400);
  }

  const distance = calculateDistanceMeters(
    lat,
    lng,
    user.branch.latitude,
    user.branch.longitude
  );

  if (distance > user.branch.radiusMeters) {
    throw new AppError(
      `You are outside your branch geofence (${distance}m away, allowed radius is ${user.branch.radiusMeters}m)`,
      403
    );
  }

  return distance;
};

// 1. GET /api/attendance/today
export const getTodayStatus = async (req, res) => {
  const today = getCairoDateString();

  const record = await Attendance.findOne({
    where: { employeeId: req.user.id, date: today }
  });

  let status = ATTENDANCE_STATUS.NOT_YET;
  if (record) {
    status = record.checkOutTime ? ATTENDANCE_STATUS.CHECKED_OUT : ATTENDANCE_STATUS.CHECKED_IN;
  }

  return sendsuccessResponse(res, {
    date: today,
    status,
    record
  }, 'Today attendance status retrieved');
};

// 2. POST /api/attendance/check-in
export const checkIn = async (req, res, next) => {
  const { latitude, longitude, notes } = req.body;
  const today = getCairoDateString();

  // 1. Validate geofence
  const distanceMeters = verifyGeofence(req.user, latitude, longitude);

  // 2. Ensure no duplicate check-in for today
  const existing = await Attendance.findOne({
    where: { employeeId: req.user.id, date: today }
  });

  if (existing) {
    return next(new AppError('You have already checked in today', 409));
  }

  // 3. Create attendance record
  const attendance = await Attendance.create({
    employeeId: req.user.id,
    date: today,
    checkInTime: new Date(),
    checkInLat: latitude,
    checkInLng: longitude,
    checkInNotes: notes || null,
    dayValue: DAY_VALUES.FULL
  });

  return sendsuccessResponse(res, {
    attendance,
    distanceMeters
  }, 'Checked in successfully', 201);
};

// 3. POST /api/attendance/check-out
export const checkOut = async (req, res, next) => {
  const { latitude, longitude, notes } = req.body;
  const today = getCairoDateString();

  // 1. Validate geofence
  const distanceMeters = verifyGeofence(req.user, latitude, longitude);

  // 2. Find today's check-in record
  const attendance = await Attendance.findOne({
    where: { employeeId: req.user.id, date: today }
  });

  if (!attendance) {
    return next(new AppError('You must check in before checking out', 400));
  }

  if (attendance.checkOutTime) {
    return next(new AppError('You have already checked out today', 409));
  }

  // 3. Calculate total work hours rounded to 2 decimals
  const now = new Date();
  const diffMs = now.getTime() - new Date(attendance.checkInTime).getTime();
  const workHours = Math.max(0, Number((diffMs / (1000 * 60 * 60)).toFixed(2)));

  // 4. Update record
  attendance.checkOutTime = now;
  attendance.checkOutLat = latitude;
  attendance.checkOutLng = longitude;
  attendance.checkOutNotes = notes || null;
  attendance.workHours = workHours;
  await attendance.save();

  return sendsuccessResponse(res, {
    attendance,
    distanceMeters
  }, 'Checked out successfully');
};

// 4. GET /api/attendance/my-history?month=11&year=2026
export const getMyHistory = async (req, res) => {
  const nowCairo = new Date(new Date().toLocaleString('en-US', { timeZone: 'Africa/Cairo' }));
  const month = req.query.month || nowCairo.getMonth() + 1;
  const year = req.query.year || nowCairo.getFullYear();

  const startDate = `${year}-${String(month).padStart(2, '0')}-01`;
  const lastDay = new Date(year, month, 0).getDate();
  const endDate = `${year}-${String(month).padStart(2, '0')}-${String(lastDay).padStart(2, '0')}`;

  const records = await Attendance.findAll({
    where: {
      employeeId: req.user.id,
      date: { [Op.between]: [startDate, endDate] }
    },
    order: [['date', 'DESC']]
  });

  const totalApprovedDays = records.reduce((sum, r) => sum + r.dayValue, 0);
  const totalWorkHours = Number(records.reduce((sum, r) => sum + r.workHours, 0).toFixed(2));

  return sendsuccessResponse(res, {
    month,
    year,
    summary: {
      totalRecords: records.length,
      totalApprovedDays,
      totalWorkHours
    },
    records
  }, 'Attendance history retrieved');
};