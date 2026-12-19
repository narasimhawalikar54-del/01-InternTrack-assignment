const mongoose = require('mongoose');

const APPLICATION_STATUSES = [
  'Applied',
  'Assessment',
  'Interview',
  'Selected',
  'Rejected',
];

const EMPLOYMENT_TYPES = ['Internship', 'Full-time'];

const isValidEmail = (value) => {
  if (!value) return true;
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
};

const isValidHttpUrl = (value) => {
  if (!value) return true;
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
};

const applicationSchema = new mongoose.Schema(
  {
    company: {
      type: String,
      required: [true, 'Company name is required'],
      trim: true,
      minlength: [1, 'Company name cannot be empty'],
      maxlength: [120, 'Company name cannot exceed 120 characters'],
    },
    role: {
      type: String,
      required: [true, 'Job role is required'],
      trim: true,
      minlength: [1, 'Job role cannot be empty'],
      maxlength: [120, 'Job role cannot exceed 120 characters'],
    },
    location: {
      type: String,
      required: [true, 'Job location is required'],
      trim: true,
      minlength: [1, 'Job location cannot be empty'],
      maxlength: [120, 'Job location cannot exceed 120 characters'],
    },
    employmentType: {
      type: String,
      required: [true, 'Employment type is required'],
      enum: {
        values: EMPLOYMENT_TYPES,
        message: 'Employment type must be either Internship or Full-time',
      },
      default: 'Internship',
    },
    salary: {
      type: String,
      trim: true,
      default: '',
      maxlength: [80, 'Salary or stipend cannot exceed 80 characters'],
    },
    appliedDate: {
      type: Date,
      required: [true, 'Application date is required'],
      default: Date.now,
    },
    status: {
      type: String,
      required: [true, 'Application status is required'],
      enum: {
        values: APPLICATION_STATUSES,
        message: `Status must be one of: ${APPLICATION_STATUSES.join(', ')}`,
      },
      default: 'Applied',
    },
    description: {
      type: String,
      trim: true,
      default: '',
      maxlength: [3000, 'Job description cannot exceed 3000 characters'],
    },
    jobUrl: {
      type: String,
      trim: true,
      default: '',
      validate: {
        validator: isValidHttpUrl,
        message: 'Please provide a valid HTTP or HTTPS URL for the job posting',
      },
    },
    recruiterName: {
      type: String,
      trim: true,
      default: '',
      maxlength: [100, 'Recruiter name cannot exceed 100 characters'],
    },
    recruiterEmail: {
      type: String,
      trim: true,
      lowercase: true,
      default: '',
      validate: {
        validator: isValidEmail,
        message: 'Please provide a valid recruiter email address',
      },
    },
    interviewDate: {
      type: Date,
      default: null,
    },
    notes: {
      type: String,
      trim: true,
      default: '',
      maxlength: [2000, 'Notes cannot exceed 2000 characters'],
    },
  },
  {
    timestamps: true,
  }
);

applicationSchema.index({ company: 'text', role: 'text' });
applicationSchema.index({ status: 1, employmentType: 1, appliedDate: -1 });

module.exports = {
  Application: mongoose.model('Application', applicationSchema),
  APPLICATION_STATUSES,
  EMPLOYMENT_TYPES,
};
