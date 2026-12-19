import React from 'react';
import {
  X,
  MapPin,
  Briefcase,
  Calendar,
  ExternalLink,
  Mail,
  User,
  DollarSign,
  Pencil,
} from 'lucide-react';
import StatusBadge from './StatusBadge';
import { formatDate } from '../utils/formatters';

export default function ApplicationDetailModal({
  application,
  onClose,
  onEdit,
}) {
  if (!application) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="detail-modal-title"
    >
      <div className="bg-white rounded-2xl shadow-xl border border-slate-200 w-full max-w-xl max-h-[90vh] flex flex-col">
        <div className="flex items-start justify-between gap-4 px-6 py-5 border-b border-slate-200">
          <div>
            <div className="flex items-center gap-2.5 flex-wrap">
              <h2
                id="detail-modal-title"
                className="text-xl font-bold text-slate-900"
              >
                {application.company}
              </h2>
              <StatusBadge status={application.status} />
            </div>
            <p className="text-sm text-slate-600 mt-1">{application.role}</p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100"
            aria-label="Close details"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="overflow-y-auto px-6 py-5 space-y-5 text-sm">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-slate-50 rounded-xl p-4 border border-slate-200">
            <div className="flex items-center gap-2.5 text-slate-700">
              <Briefcase className="w-4 h-4 text-slate-400 shrink-0" />
              <div>
                <p className="text-xs text-slate-500">Employment Type</p>
                <p className="font-medium">{application.employmentType}</p>
              </div>
            </div>

            <div className="flex items-center gap-2.5 text-slate-700">
              <MapPin className="w-4 h-4 text-slate-400 shrink-0" />
              <div>
                <p className="text-xs text-slate-500">Location</p>
                <p className="font-medium">{application.location}</p>
              </div>
            </div>

            <div className="flex items-center gap-2.5 text-slate-700">
              <DollarSign className="w-4 h-4 text-slate-400 shrink-0" />
              <div>
                <p className="text-xs text-slate-500">Salary / Stipend</p>
                <p className="font-medium">{application.salary || 'Not specified'}</p>
              </div>
            </div>

            <div className="flex items-center gap-2.5 text-slate-700">
              <Calendar className="w-4 h-4 text-slate-400 shrink-0" />
              <div>
                <p className="text-xs text-slate-500">Applied On</p>
                <p className="font-medium">{formatDate(application.appliedDate)}</p>
              </div>
            </div>

            <div className="flex items-center gap-2.5 text-slate-700">
              <Calendar className="w-4 h-4 text-indigo-500 shrink-0" />
              <div>
                <p className="text-xs text-slate-500">Interview Date</p>
                <p className="font-medium">
                  {application.interviewDate
                    ? formatDate(application.interviewDate)
                    : 'Not scheduled'}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2.5 text-slate-700">
              <ExternalLink className="w-4 h-4 text-slate-400 shrink-0" />
              <div className="min-w-0">
                <p className="text-xs text-slate-500">Job Posting</p>
                {application.jobUrl ? (
                  <a
                    href={application.jobUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-medium text-indigo-600 hover:underline truncate block"
                  >
                    Open Job Link
                  </a>
                ) : (
                  <p className="font-medium text-slate-500">Not provided</p>
                )}
              </div>
            </div>
          </div>

          {(application.recruiterName || application.recruiterEmail) && (
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">
                Recruiter Contact
              </h3>
              <div className="flex flex-wrap gap-4 bg-white border border-slate-200 rounded-lg p-3">
                {application.recruiterName && (
                  <div className="flex items-center gap-2 text-slate-700">
                    <User className="w-4 h-4 text-slate-400" />
                    <span>{application.recruiterName}</span>
                  </div>
                )}
                {application.recruiterEmail && (
                  <a
                    href={`mailto:${application.recruiterEmail}`}
                    className="flex items-center gap-2 text-indigo-600 hover:underline"
                  >
                    <Mail className="w-4 h-4" />
                    <span>{application.recruiterEmail}</span>
                  </a>
                )}
              </div>
            </div>
          )}

          {application.description && (
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
                Job Description
              </h3>
              <p className="text-slate-700 whitespace-pre-line leading-relaxed bg-slate-50 rounded-lg p-3 border border-slate-200">
                {application.description}
              </p>
            </div>
          )}

          {application.notes && (
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
                Personal Notes
              </h3>
              <p className="text-slate-700 whitespace-pre-line leading-relaxed bg-indigo-50/50 rounded-lg p-3 border border-indigo-100">
                {application.notes}
              </p>
            </div>
          )}

          <div className="text-xs text-slate-400 pt-2 border-t border-slate-100 flex justify-between">
            <span>Created: {formatDate(application.createdAt)}</span>
            <span>Last Updated: {formatDate(application.updatedAt)}</span>
          </div>
        </div>

        <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-slate-200">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-lg text-sm font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 transition-colors"
          >
            Close
          </button>
          <button
            type="button"
            onClick={() => {
              onClose();
              onEdit(application);
            }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 transition-colors"
          >
            <Pencil className="w-4 h-4" />
            <span>Edit Application</span>
          </button>
        </div>
      </div>
    </div>
  );
}
