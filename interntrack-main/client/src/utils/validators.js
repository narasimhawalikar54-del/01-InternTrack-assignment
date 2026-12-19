import { APPLICATION_STATUSES, EMPLOYMENT_TYPES } from './constants';

export const validateApplicationForm = (values) => {
  const errors = {};

  if (!values.company || !values.company.trim()) {
    errors.company = 'Company name is required';
  } else if (values.company.trim().length > 120) {
    errors.company = 'Company name cannot exceed 120 characters';
  }

  if (!values.role || !values.role.trim()) {
    errors.role = 'Job role is required';
  } else if (values.role.trim().length > 120) {
    errors.role = 'Job role cannot exceed 120 characters';
  }

  if (!values.location || !values.location.trim()) {
    errors.location = 'Job location is required';
  } else if (values.location.trim().length > 120) {
    errors.location = 'Job location cannot exceed 120 characters';
  }

  if (!EMPLOYMENT_TYPES.includes(values.employmentType)) {
    errors.employmentType = 'Please select a valid employment type';
  }

  if (!APPLICATION_STATUSES.includes(values.status)) {
    errors.status = 'Please select a valid application status';
  }

  if (!values.appliedDate) {
    errors.appliedDate = 'Application date is required';
  } else if (Number.isNaN(new Date(values.appliedDate).getTime())) {
    errors.appliedDate = 'Please enter a valid application date';
  }

  if (values.jobUrl && values.jobUrl.trim()) {
    try {
      const parsed = new URL(values.jobUrl.trim());
      if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
        errors.jobUrl = 'URL must start with http:// or https://';
      }
    } catch {
      errors.jobUrl = 'Please enter a valid URL (e.g., https://company.com/jobs)';
    }
  }

  if (values.recruiterEmail && values.recruiterEmail.trim()) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(values.recruiterEmail.trim())) {
      errors.recruiterEmail = 'Please enter a valid email address';
    }
  }

  if (values.interviewDate && Number.isNaN(new Date(values.interviewDate).getTime())) {
    errors.interviewDate = 'Please enter a valid interview date';
  }

  return errors;
};
