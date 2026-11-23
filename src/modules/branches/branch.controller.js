import { Branch } from '../../common/config/models.js';
import { AppError } from '../../common/utils/appError.js';
import { sendsuccessResponse } from '../../common/utils/apiResponse.js';

// 1. POST /api/branches - Create a new branch
export const createBranch = async (req, res) => {
  const { name, latitude, longitude, radiusMeters } = req.body;

  // Prevent duplicate branch names
  const existing = await Branch.findOne({ where: { name } });
  if (existing) {
    throw new AppError('Branch with this name already exists', 409);
  }

  // Create branch (radiusMeters defaults to 250 via Joi validation schema)
  const branch = await Branch.create({
    name,
    latitude,
    longitude,
    radiusMeters
  });

  return sendsuccessResponse(res, branch, 'Branch created successfully', 201);
};

// 2. GET /api/branches - Retrieve all branches ordered by ID
export const getAllBranches = async (req, res) => {
  const branches = await Branch.findAll({ order: [['id', 'ASC']] });
  return sendsuccessResponse(res, branches, 'Branches fetched successfully');
};

// 3. PATCH /api/branches/:id - Update an existing branch
export const updateBranch = async (req, res) => {
  const branch = await Branch.findByPk(req.params.id);
  if (!branch) {
    throw new AppError('Branch not found', 404);
  }

  // Ensure the new branch name does not conflict with another existing branch
  if (req.body.name && req.body.name !== branch.name) {
    const duplicate = await Branch.findOne({ where: { name: req.body.name } });
    if (duplicate) {
      throw new AppError('Branch with this name already exists', 409);
    }
  }

  await branch.update(req.body);
  return sendsuccessResponse(res, branch, 'Branch updated successfully');
};