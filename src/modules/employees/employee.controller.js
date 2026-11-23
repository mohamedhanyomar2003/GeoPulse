import { Employee, Branch } from '../../common/config/models.js';
import { AppError } from '../../common/utils/appError.js';
import { sendsuccessResponse } from '../../common/utils/apiResponse.js';
// 1. POST /api/employees - Create a new employee
export const createEmployee = async (req, res) => {
  const { name, phone, password, branchId, baseSalary, role } = req.body;

  // Check if phone number is already registered
  const existingPhone = await Employee.findOne({ where: { phone } });
  if (existingPhone) {
    throw new AppError('An employee with this phone number already exists', 409);
  }

  // Verify that the assigned branch exists
  const branch = await Branch.findByPk(branchId);
  if (!branch) {
    throw new AppError('Assigned branch not found', 404);
  }

  const employee = await Employee.create({
    name,
    phone,
    password,
    branchId,
    baseSalary,
    role
  });

  // Attach branch name to the returned employee object
  await employee.reload({
    include: [{ model: Branch, as: 'branch', attributes: ['id', 'name'] }]
  });

  return sendsuccessResponse(res, employee, 'Employee created successfully', 201);
};

// 2. GET /api/employees - Retrieve all employees
export const getAllEmployees = async (req, res) => {
  const employees = await Employee.findAll({
    include: [{ model: Branch, as: 'branch', attributes: ['id', 'name'] }],
    order: [['id', 'ASC']]
  });

  return sendsuccessResponse(res, employees, 'Employees fetched successfully');
};