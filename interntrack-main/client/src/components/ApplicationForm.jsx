import React, { useState, useEffect } from 'react';
import { X, Loader2 } from 'lucide-react';
import { APPLICATION_STATUSES, EMPLOYMENT_TYPES } from '../utils/constants';
import { toInputDate } from '../utils/formatters';
import { validateApplicationForm } from '../utils/validators';

const getInitialState = (initialData) => ({
  company: initialData?.company || '',
  role: initialData?.role || '',
  location: initialData?.location || '',
  employmentType: initialData?.employmentType || 'Internship',
  salary: initialData?.salary || '',
  appliedDate: initialData?.appliedDate
    ? toInputDate(initialData.appliedDate)
    : toInputDate(new Date()),
  status: initialData?.status || 'Applied',
  description: initialData?.description || '',
  jobUrl: initialData?.jobUrl || '',
  recruiterName: initialData?.recruiterName || '',
  recruiterEmail: initialData?.recruiterEmail || '',
  interviewDate: initialData?.interviewDate
    ? toInputDate(initialData.interviewDate)
    : '',
  notes: initialData?.notes || '',
});

export default function ApplicationForm({
  isOpen,
  initialData = null,
  onClose,
  onSubmit,
  submitting = false,
  serverError = '',
}) {
  const [formData, setFormData] = useState(() => getInitialState(initialData));
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (isOpen) {
      setFormData(getInitialState(initialData));
      setErrors({});
    }
  }, [isOpen, initialData]);

  if (!isOpen) return null;

  const isEditing = Boolean(initialData?._id);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validationErrors = validateApplicationForm(formData);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    const payload = {
      ...formData,
      company: formData.company.trim(),
      role: formData.role.trim(),
      location: formData.location.trim(),
      salary: formData.salary.trim(),
      description: formData.description.trim(),
      jobUrl: formData.jobUrl.trim(),
      recruiterName: formData.recruiterName.trim(),
      recruiterEmail: formData.recruiterEmail.trim(),
      interviewDate: formData.interviewDate || null,
      notes: formData.notes.trim(),
    };

    await onSubmit(payload);
  };

  const inputClass = (field) =>
    `w-full rounded-lg border px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 ${
      errors[field] ? 'border-rose-400 bg-rose-50/40' : 'border-slate-300 bg-white'
    }`;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="application-form-title"
    >
      <div className="bg-white rounded-2xl shadow-xl border border-slate-200 w-full max-w-2xl max-h-[90vh] flex flex-col">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200">
          <div>
            <h2
              id="application-form-title"
              className="text-lg font-semibold text-slate-900"
            >
              {isEditing ? 'Edit Application' : 'Add New Application'}
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Track role details, recruiter contacts, and interview timelines.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="overflow-y-auto px-6 py-5 space-y-4">
          {serverError && (
            <div className="rounded-lg bg-rose-50 border border-rose-200 px-4 py-3 text-sm text-rose-700">
              {serverError}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Company Name <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                name="company"
                value={formData.company}
                onChange={handleChange}
                placeholder="e.g., Frigga Cloud Labs"
                className={inputClass('company')}
              />
              {errors.company && (
                <p className="mt-1 text-xs text-rose-600">{errors.company}</p>
              )}
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Job Role <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                name="role"
                value={formData.role}
                onChange={handleChange}
                placeholder="e.g., Software Developer Intern"
                className={inputClass('role')}
              />
              {errors.role && (
                <p className="mt-1 text-xs text-rose-600">{errors.role}</p>
              )}
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Job Location <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                name="location"
                value={formData.location}
                onChange={handleChange}
                placeholder="e.g., Bengaluru / Remote"
                className={inputClass('location')}
              />
              {errors.location && (
                <p className="mt-1 text-xs text-rose-600">{errors.location}</p>
              )}
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Employment Type <span className="text-rose-500">*</span>
              </label>
              <select
                name="employmentType"
                value={formData.employmentType}
                onChange={handleChange}
                className={inputClass('employmentType')}
              >
                {EMPLOYMENT_TYPES.map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Salary / Stipend
              </label>
              <input
                type="text"
                name="salary"
                value={formData.salary}
                onChange={handleChange}
                placeholder="e.g., ₹25,000 / month or ₹10 LPA"
                className={inputClass('salary')}
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Application Status <span className="text-rose-500">*</span>
              </label>
              <select
                name="status"
                value={formData.status}
                onChange={handleChange}
                className={inputClass('status')}
              >
                {APPLICATION_STATUSES.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Application Date <span className="text-rose-500">*</span>
              </label>
              <input
                type="date"
                name="appliedDate"
                value={formData.appliedDate}
                onChange={handleChange}
                className={inputClass('appliedDate')}
              />
              {errors.appliedDate && (
                <p className="mt-1 text-xs text-rose-600">{errors.appliedDate}</p>
              )}
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Interview Date
              </label>
              <input
                type="date"
                name="interviewDate"
                value={formData.interviewDate}
                onChange={handleChange}
                className={inputClass('interviewDate')}
              />
              {errors.interviewDate && (
                <p className="mt-1 text-xs text-rose-600">{errors.interviewDate}</p>
              )}
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Job Posting URL
              </label>
              <input
                type="url"
                name="jobUrl"
                value={formData.jobUrl}
                onChange={handleChange}
                placeholder="https://company.com/careers/role"
                className={inputClass('jobUrl')}
              />
              {errors.jobUrl && (
                <p className="mt-1 text-xs text-rose-600">{errors.jobUrl}</p>
              )}
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Recruiter Name
              </label>
              <input
                type="text"
                name="recruiterName"
                value={formData.recruiterName}
                onChange={handleChange}
                placeholder="e.g., Ananya Sharma"
                className={inputClass('recruiterName')}
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Recruiter Email
              </label>
              <input
                type="email"
                name="recruiterEmail"
                value={formData.recruiterEmail}
                onChange={handleChange}
                placeholder="recruiter@company.com"
                className={inputClass('recruiterEmail')}
              />
              {errors.recruiterEmail && (
                <p className="mt-1 text-xs text-rose-600">
                  {errors.recruiterEmail}
                </p>
              )}
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Job Description
              </label>
              <textarea
                name="description"
                rows={3}
                value={formData.description}
                onChange={handleChange}
                placeholder="Key responsibilities, tech stack, or eligibility notes..."
                className={inputClass('description')}
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Personal Notes
              </label>
              <textarea
                name="notes"
                rows={2}
                value={formData.notes}
                onChange={handleChange}
                placeholder="Preparation checklist, follow-up reminders, referral info..."
                className={inputClass('notes')}
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-200">
            <button
              type="button"
              onClick={onClose}
              disabled={submitting}
              className="px-4 py-2 rounded-lg text-sm font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 transition-colors disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 transition-colors disabled:opacity-60"
            >
              {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
              <span>{isEditing ? 'Save Changes' : 'Create Application'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
