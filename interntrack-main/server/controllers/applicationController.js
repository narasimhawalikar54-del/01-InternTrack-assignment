const mongoose = require('mongoose');
const {
  Application,
  APPLICATION_STATUSES,
  EMPLOYMENT_TYPES,
} = require('../models/Application');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');

const ALLOWED_FIELDS = [
  'company',
  'role',
  'location',
  'employmentType',
  'salary',
  'appliedDate',
  'status',
  'description',
  'jobUrl',
  'recruiterName',
  'recruiterEmail',
  'interviewDate',
  'notes',
];

const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const parseDateField = (value, fieldLabel, allowNull = false) => {
  if (value === undefined) return undefined;
  if (value === null || value === '') {
    if (allowNull) return null;
    throw new AppError(`${fieldLabel} cannot be empty`, 400);
  }
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) {
    throw new AppError(`Invalid ${fieldLabel.toLowerCase()} format`, 400);
  }
  return parsed;
};

const sanitizePayload = (body = {}, isUpdate = false) => {
  const sanitized = {};

  for (const field of ALLOWED_FIELDS) {
    if (!Object.prototype.hasOwnProperty.call(body, field)) continue;

    const value = body[field];
    if (field === 'appliedDate') {
      sanitized.appliedDate = parseDateField(value, 'Application date', false);
    } else if (field === 'interviewDate') {
      sanitized.interviewDate = parseDateField(value, 'Interview date', true);
    } else if (typeof value === 'string') {
      sanitized[field] = value.trim();
    } else if (value === null && !['company', 'role', 'location', 'employmentType', 'status'].includes(field)) {
      sanitized[field] = '';
    } else {
      sanitized[field] = value;
    }
  }

  if (!isUpdate && sanitized.appliedDate === undefined) {
    sanitized.appliedDate = new Date();
  }

  return sanitized;
};

const getDayRange = (date) => {
  const start = new Date(date);
  start.setUTCHours(0, 0, 0, 0);
  const end = new Date(date);
  end.setUTCHours(23, 59, 59, 999);
  return { start, end };
};

const checkDuplicateApplication = async ({
  company,
  role,
  appliedDate,
  excludeId = null,
}) => {
  if (!company || !role || !appliedDate) return;

  const { start, end } = getDayRange(appliedDate);
  const query = {
    company: { $regex: new RegExp(`^${escapeRegex(company)}$`, 'i') },
    role: { $regex: new RegExp(`^${escapeRegex(role)}$`, 'i') },
    appliedDate: { $gte: start, $lte: end },
  };

  if (excludeId) {
    query._id = { $ne: excludeId };
  }

  const existing = await Application.findOne(query).lean();
  if (existing) {
    throw new AppError(
      `An application for "${role}" at "${company}" on this date already exists`,
      409
    );
  }
};

// @desc    Create a new job/internship application
// @route   POST /api/applications
// @access  Public
const createApplication = asyncHandler(async (req, res) => {
  const payload = sanitizePayload(req.body, false);

  await checkDuplicateApplication({
    company: payload.company,
    role: payload.role,
    appliedDate: payload.appliedDate,
  });

  const application = await Application.create(payload);

  res.status(201).json({
    success: true,
    message: 'Application created successfully',
    data: application,
  });
});

// @desc    Get all applications with search, filter, sort, and pagination
// @route   GET /api/applications
// @access  Public
const getApplications = asyncHandler(async (req, res) => {
  const {
    search = '',
    status = '',
    employmentType = '',
    sortBy = 'appliedDate',
    sortOrder,
    page = '1',
    limit = '10',
  } = req.query;

  const filter = {};

  if (search && search.trim()) {
    const regex = new RegExp(escapeRegex(search.trim()), 'i');
    filter.$or = [{ company: regex }, { role: regex }];
  }

  if (status && status !== 'All') {
    if (!APPLICATION_STATUSES.includes(status)) {
      throw new AppError(
        `Invalid status filter. Allowed values: ${APPLICATION_STATUSES.join(', ')}`,
        400
      );
    }
    filter.status = status;
  }

  if (employmentType && employmentType !== 'All') {
    if (!EMPLOYMENT_TYPES.includes(employmentType)) {
      throw new AppError(
        `Invalid employment type filter. Allowed values: ${EMPLOYMENT_TYPES.join(', ')}`,
        400
      );
    }
    filter.employmentType = employmentType;
  }

  const allowedSortFields = ['appliedDate', 'company', 'createdAt', 'interviewDate', 'status'];
  const resolvedSortField = allowedSortFields.includes(sortBy) ? sortBy : 'appliedDate';
  const defaultOrder = resolvedSortField === 'company' ? 'asc' : 'desc';
  const resolvedOrder = sortOrder === 'asc' || sortOrder === 'desc' ? sortOrder : defaultOrder;
  const sortDirection = resolvedOrder === 'asc' ? 1 : -1;

  const sortOptions = {
    [resolvedSortField]: sortDirection,
    createdAt: -1,
  };

  const pageNum = Math.max(1, parseInt(page, 10) || 1);
  const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10) || 10));
  const skip = (pageNum - 1) * limitNum;

  const query = Application.find(filter).sort(sortOptions).skip(skip).limit(limitNum);
  if (resolvedSortField === 'company') {
    query.collation({ locale: 'en', strength: 2 });
  }

  const [applications, total] = await Promise.all([
    query.lean(),
    Application.countDocuments(filter),
  ]);

  const totalPages = Math.max(1, Math.ceil(total / limitNum));

  res.status(200).json({
    success: true,
    data: applications,
    pagination: {
      total,
      page: pageNum,
      limit: limitNum,
      totalPages,
      hasNextPage: pageNum < totalPages,
      hasPrevPage: pageNum > 1,
    },
  });
});

// @desc    Get single application by ID
// @route   GET /api/applications/:id
// @access  Public
const getApplicationById = asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new AppError(`Invalid application ID: "${id}"`, 400);
  }

  const application = await Application.findById(id).lean();
  if (!application) {
    throw new AppError('Application not found', 404);
  }

  res.status(200).json({
    success: true,
    data: application,
  });
});

// @desc    Update an existing application
// @route   PUT /api/applications/:id
// @access  Public
const updateApplication = asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new AppError(`Invalid application ID: "${id}"`, 400);
  }

  const existing = await Application.findById(id);
  if (!existing) {
    throw new AppError('Application not found', 404);
  }

  const payload = sanitizePayload(req.body, true);
  if (Object.keys(payload).length === 0) {
    throw new AppError('No valid fields provided for update', 400);
  }

  const nextCompany = payload.company !== undefined ? payload.company : existing.company;
  const nextRole = payload.role !== undefined ? payload.role : existing.role;
  const nextAppliedDate =
    payload.appliedDate !== undefined ? payload.appliedDate : existing.appliedDate;

  if (
    payload.company !== undefined ||
    payload.role !== undefined ||
    payload.appliedDate !== undefined
  ) {
    await checkDuplicateApplication({
      company: nextCompany,
      role: nextRole,
      appliedDate: nextAppliedDate,
      excludeId: id,
    });
  }

  const updated = await Application.findByIdAndUpdate(id, payload, {
    new: true,
    runValidators: true,
  });

  res.status(200).json({
    success: true,
    message: 'Application updated successfully',
    data: updated,
  });
});

// @desc    Delete an application
// @route   DELETE /api/applications/:id
// @access  Public
const deleteApplication = asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new AppError(`Invalid application ID: "${id}"`, 400);
  }

  const deleted = await Application.findByIdAndDelete(id);
  if (!deleted) {
    throw new AppError('Application not found', 404);
  }

  res.status(200).json({
    success: true,
    message: 'Application deleted successfully',
    data: { id },
  });
});

// @desc    Get dashboard and analytics statistics from MongoDB
// @route   GET /api/applications/stats
// @access  Public
const getApplicationStats = asyncHandler(async (req, res) => {
  const now = new Date();
  const startOfToday = new Date(now);
  startOfToday.setHours(0, 0, 0, 0);

  const sevenDaysAgo = new Date(now);
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

  const thirtyDaysAgo = new Date(now);
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

  const [
    statusCounts,
    employmentCounts,
    monthlyRaw,
    recentApplications,
    upcomingInterviews,
    last7DaysCount,
    last30DaysCount,
    updatedLast7DaysCount,
  ] = await Promise.all([
    Application.aggregate([
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]),
    Application.aggregate([
      { $group: { _id: '$employmentType', count: { $sum: 1 } } },
    ]),
    Application.aggregate([
      {
        $group: {
          _id: {
            year: { $year: '$appliedDate' },
            month: { $month: '$appliedDate' },
          },
          total: { $sum: 1 },
          applied: {
            $sum: { $cond: [{ $eq: ['$status', 'Applied'] }, 1, 0] },
          },
          assessment: {
            $sum: { $cond: [{ $eq: ['$status', 'Assessment'] }, 1, 0] },
          },
          interview: {
            $sum: { $cond: [{ $eq: ['$status', 'Interview'] }, 1, 0] },
          },
          selected: {
            $sum: { $cond: [{ $eq: ['$status', 'Selected'] }, 1, 0] },
          },
          rejected: {
            $sum: { $cond: [{ $eq: ['$status', 'Rejected'] }, 1, 0] },
          },
        },
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } },
    ]),
    Application.find()
      .sort({ appliedDate: -1, createdAt: -1 })
      .limit(5)
      .lean(),
    Application.find({
      interviewDate: { $gte: startOfToday },
      status: { $ne: 'Rejected' },
    })
      .sort({ interviewDate: 1 })
      .limit(5)
      .lean(),
    Application.countDocuments({ appliedDate: { $gte: sevenDaysAgo } }),
    Application.countDocuments({ appliedDate: { $gte: thirtyDaysAgo } }),
    Application.countDocuments({ updatedAt: { $gte: sevenDaysAgo } }),
  ]);

  const statusMap = Object.fromEntries(
    APPLICATION_STATUSES.map((status) => [status, 0])
  );
  for (const item of statusCounts) {
    if (Object.prototype.hasOwnProperty.call(statusMap, item._id)) {
      statusMap[item._id] = item.count;
    }
  }

  const total = Object.values(statusMap).reduce((sum, val) => sum + val, 0);

  const summary = {
    total,
    applied: statusMap.Applied,
    assessment: statusMap.Assessment,
    interview: statusMap.Interview,
    selected: statusMap.Selected,
    rejected: statusMap.Rejected,
  };

  const statusDistribution = APPLICATION_STATUSES.map((status) => ({
    status,
    count: statusMap[status],
    percentage: total > 0 ? Number(((statusMap[status] / total) * 100).toFixed(1)) : 0,
  }));

  const empMap = Object.fromEntries(EMPLOYMENT_TYPES.map((type) => [type, 0]));
  for (const item of employmentCounts) {
    if (Object.prototype.hasOwnProperty.call(empMap, item._id)) {
      empMap[item._id] = item.count;
    }
  }

  const employmentTypeDistribution = EMPLOYMENT_TYPES.map((type) => ({
    type,
    count: empMap[type],
    percentage: total > 0 ? Number(((empMap[type] / total) * 100).toFixed(1)) : 0,
  }));

  const monthFormatter = new Intl.DateTimeFormat('en-US', {
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  });

  const monthlyTrends = monthlyRaw.map((item) => {
    const monthStr = String(item._id.month).padStart(2, '0');
    const dateObj = new Date(Date.UTC(item._id.year, item._id.month - 1, 1));
    return {
      month: `${item._id.year}-${monthStr}`,
      label: monthFormatter.format(dateObj),
      total: item.total,
      applied: item.applied,
      assessment: item.assessment,
      interview: item.interview,
      selected: item.selected,
      rejected: item.rejected,
    };
  });

  const activePipeline =
    statusMap.Applied + statusMap.Assessment + statusMap.Interview;
  const reachedInterviewOrSelected = statusMap.Interview + statusMap.Selected;

  const selectionRejectionStats = {
    total,
    selected: statusMap.Selected,
    rejected: statusMap.Rejected,
    activePipeline,
    selectionRate:
      total > 0 ? Number(((statusMap.Selected / total) * 100).toFixed(1)) : 0,
    rejectionRate:
      total > 0 ? Number(((statusMap.Rejected / total) * 100).toFixed(1)) : 0,
    interviewConversionRate:
      total > 0
        ? Number(((reachedInterviewOrSelected / total) * 100).toFixed(1))
        : 0,
  };

  const activityOverview = {
    last7Days: last7DaysCount,
    last30Days: last30DaysCount,
    updatedLast7Days: updatedLast7DaysCount,
  };

  res.status(200).json({
    success: true,
    data: {
      summary,
      statusDistribution,
      employmentTypeDistribution,
      monthlyTrends,
      selectionRejectionStats,
      activityOverview,
      recentApplications,
      upcomingInterviews,
    },
  });
});

module.exports = {
  createApplication,
  getApplications,
  getApplicationById,
  updateApplication,
  deleteApplication,
  getApplicationStats,
};
