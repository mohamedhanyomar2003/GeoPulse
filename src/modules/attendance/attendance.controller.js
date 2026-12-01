import { Op } from 'sequelize';
import { Attendance,Employee,Branch,MonthlyPayroll} from '../../common/config/models.js';
import { ATTENDANCE_STATUS, DAY_VALUES, ROLES,PAYROLL_STATUS } from '../../common/config/constants.js';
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

// 5. GET /api/attendance/admin/all
export const getAllAttendanceAdmin = async (req, res) => {
  const { date, month, year, employeeId, branchId } = req.query;

  const where = {};
  if (date) {
    where.date = date;
  } else if (month && year) {
    const startDate = `${year}-${String(month).padStart(2, '0')}-01`;
    const lastDay = new Date(year, month, 0).getDate();
    const endDate = `${year}-${String(month).padStart(2, '0')}-${String(lastDay).padStart(2, '0')}`;
    where.date = { [Op.between]: [startDate, endDate] };
  }

  if (employeeId) where.employeeId = Number(employeeId);

  const employeeWhere = { role: ROLES.EMPLOYEE };
  if (branchId) employeeWhere.branchId = Number(branchId);

  const records = await Attendance.findAll({
    where,
    include: [
      {
        model: Employee,
        as: 'employee',
        where: employeeWhere,
        attributes: ['id', 'name', 'phone', 'branchId'],
        include: [{ model: Branch, as: 'branch', attributes: ['id', 'name'] }]
      }
    ],
    order: [['date', 'DESC'], ['checkInTime', 'DESC']]
  });

  return sendsuccessResponse(res, {
    count: records.length,
    records
  }, 'Attendance records retrieved successfully');
};

// 6. GET /api/attendance/admin/daily-summary?date=YYYY-MM-DD
export const getDailySummaryAdmin = async (req, res) => {
  const targetDate = req.query.date || getCairoDateString();

  const [employees, records] = await Promise.all([
    Employee.findAll({
      where: { role: ROLES.EMPLOYEE, isActive: true },
      attributes: ['id', 'name', 'phone', 'branchId'],
      include: [{ model: Branch, as: 'branch', attributes: ['id', 'name'] }],
      order: [['id', 'ASC']]
    }),
    Attendance.findAll({ where: { date: targetDate } })
  ]);

  const recordsMap = new Map(records.map((r) => [r.employeeId, r]));

  const report = employees.map((emp) => {
    const record = recordsMap.get(emp.id) || null;
    let status = ATTENDANCE_STATUS.NOT_YET;
    if (record) {
      status = record.checkOutTime ? ATTENDANCE_STATUS.CHECKED_OUT : ATTENDANCE_STATUS.CHECKED_IN;
    }

    return {
      employee: emp,
      status,
      record
    };
  });

  const stats = {
    date: targetDate,
    totalEmployees: employees.length,
    checkedIn: report.filter((r) => r.status === ATTENDANCE_STATUS.CHECKED_IN).length,
    checkedOut: report.filter((r) => r.status === ATTENDANCE_STATUS.CHECKED_OUT).length,
    notYet: report.filter((r) => r.status === ATTENDANCE_STATUS.NOT_YET).length
  };

  return sendsuccessResponse(res, { stats, report }, 'Daily attendance summary retrieved');
};

// 7. PATCH /api/attendance/admin/:id
export const updateAttendanceAdmin = async (req, res, next) => {
  const attendance = await Attendance.findByPk(req.params.id);
  if (!attendance) {
    return next(new AppError('Attendance record not found', 404));
  }

  const [recordYear, recordMonth] = attendance.date.split('-').map(Number);

const closedPayroll = await MonthlyPayroll.findOne({
  where: {
    employeeId: attendance.employeeId,
    month: recordMonth,
    year: recordYear,
    status: PAYROLL_STATUS.CLOSED
  }
});

if (closedPayroll) {
  return next(new AppError('Cannot modify attendance record because payroll for this month is already CLOSED', 403));
}
  const updates = { ...req.body };

  const effectiveCheckIn = updates.checkInTime ? new Date(updates.checkInTime) : new Date(attendance.checkInTime);
  const effectiveCheckOut = updates.checkOutTime !== undefined
    ? (updates.checkOutTime ? new Date(updates.checkOutTime) : null)
    : (attendance.checkOutTime ? new Date(attendance.checkOutTime) : null);

  if (effectiveCheckIn && effectiveCheckOut) {
    const diffMs = effectiveCheckOut.getTime() - effectiveCheckIn.getTime();
    if (diffMs < 0) {
      return next(new AppError('Check-out time cannot be earlier than check-in time', 400));
    }
    updates.workHours = Math.max(0, Number((diffMs / (1000 * 60 * 60)).toFixed(2)));
  } else if (effectiveCheckOut === null) {
    updates.workHours = 0;
  }

  await attendance.update(updates);

  return sendsuccessResponse(res, { attendance }, 'Attendance record updated successfully');
};


// 8. POST /api/attendance/admin/bulk
export const bulkCreateAttendanceAdmin = async (req, res, next) => {
  const { employeeId, records } = req.body;

  // 1. Verify employee exists and has EMPLOYEE role
  const employee = await Employee.findByPk(employeeId, {
    include: [{ model: Branch, as: 'branch' }]
  });

  if (!employee || employee.role !== ROLES.EMPLOYEE) {
    return next(new AppError('Valid employee not found', 404));
  }

  // 2. Ensure none of the target months have a CLOSED payroll
  const monthsToCheck = [...new Set(records.map((r) => r.date.slice(0, 7)))];
  for (const ym of monthsToCheck) {
    const [year, month] = ym.split('-').map(Number);
    const closedPayroll = await MonthlyPayroll.findOne({
      where: { employeeId, month, year, status: PAYROLL_STATUS.CLOSED }
    });
    if (closedPayroll) {
      return next(new AppError(`Cannot add attendance for ${ym} because payroll is CLOSED`, 403));
    }
  }

  // 3. Skip dates that already exist for this employee
  const dates = records.map((r) => r.date);
  const existingRecords = await Attendance.findAll({
    where: { employeeId, date: { [Op.in]: dates } },
    attributes: ['date']
  });
  const existingDates = new Set(existingRecords.map((r) => r.date));

  const fallbackLat = employee.branch?.latitude || 0;
  const fallbackLng = employee.branch?.longitude || 0;

  const rowsToInsert = records
    .filter((r) => !existingDates.has(r.date))
    .map((r) => {
      // Default shift: 09:00 to 17:00 Cairo time (+02:00) if timestamps are omitted
      const checkIn = r.checkInTime ? new Date(r.checkInTime) : new Date(`${r.date}T09:00:00+02:00`);
      const checkOut = r.checkOutTime !== undefined
        ? (r.checkOutTime ? new Date(r.checkOutTime) : null)
        : new Date(`${r.date}T17:00:00+02:00`);

      const workHours = checkOut
        ? Math.max(0, Number(((checkOut - checkIn) / (1000 * 60 * 60)).toFixed(2)))
        : 0;

      return {
        employeeId,
        date: r.date,
        checkInTime: checkIn,
        checkOutTime: checkOut,
        checkInLat: fallbackLat,
        checkInLng: fallbackLng,
        checkOutLat: checkOut ? fallbackLat : null,
        checkOutLng: checkOut ? fallbackLng : null,
        checkInNotes: r.checkInNotes || 'Manual entry by Admin',
        workHours,
        dayValue: r.dayValue ?? DAY_VALUES.FULL
      };
    });

  if (rowsToInsert.length === 0) {
    return next(new AppError('All provided dates already have attendance records for this employee', 409));
  }

  const created = await Attendance.bulkCreate(rowsToInsert);

  return sendsuccessResponse(res, {
    insertedCount: created.length,
    skippedCount: existingDates.size,
    records: created
  }, 'Bulk attendance records added successfully', 201);
};