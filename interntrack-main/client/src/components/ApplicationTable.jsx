import React from 'react';
import { Eye, Pencil, Trash2, MapPin, Calendar, ExternalLink } from 'lucide-react';
import StatusBadge from './StatusBadge';
import { APPLICATION_STATUSES } from '../utils/constants';
import { formatDate } from '../utils/formatters';

export default function ApplicationTable({
  applications,
  onView,
  onEdit,
  onDelete,
  onStatusChange,
  updatingId,
}) {
  return (
    <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
      {/* Desktop & Tablet Table */}
      <div className="hidden md:block overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold uppercase tracking-wider text-slate-500">
              <th className="py-3.5 px-4">Company & Role</th>
              <th className="py-3.5 px-4">Type & Location</th>
              <th className="py-3.5 px-4">Compensation</th>
              <th className="py-3.5 px-4">Applied Date</th>
              <th className="py-3.5 px-4">Status</th>
              <th className="py-3.5 px-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200 text-sm">
            {applications.map((app) => (
              <tr
                key={app._id}
                className="hover:bg-slate-50/80 transition-colors"
              >
                <td className="py-3.5 px-4">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onView(app)}
                      className="font-semibold text-slate-900 hover:text-indigo-600 text-left"
                    >
                      {app.company}
                    </button>
                    {app.jobUrl && (
                      <a
                        href={app.jobUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-slate-400 hover:text-indigo-600"
                        title="Open job posting"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    )}
                  </div>
                  <p className="text-slate-600 text-xs mt-0.5">{app.role}</p>
                </td>

                <td className="py-3.5 px-4">
                  <span className="inline-block text-xs font-medium px-2 py-0.5 rounded bg-slate-100 text-slate-700">
                    {app.employmentType}
                  </span>
                  <p className="text-xs text-slate-500 mt-1 flex items-center gap-1">
                    <MapPin className="w-3 h-3 shrink-0" />
                    <span className="truncate max-w-[160px]">
                      {app.location}
                    </span>
                  </p>
                </td>

                <td className="py-3.5 px-4 text-slate-700 text-xs font-medium">
                  {app.salary || '—'}
                </td>

                <td className="py-3.5 px-4 text-slate-600 text-xs">
                  <div>{formatDate(app.appliedDate)}</div>
                  {app.interviewDate && (
                    <div className="text-[11px] text-indigo-600 mt-0.5">
                      Interview: {formatDate(app.interviewDate)}
                    </div>
                  )}
                </td>

                <td className="py-3.5 px-4">
                  <div className="flex items-center gap-2">
                    <select
                      aria-label={`Update status for ${app.company}`}
                      value={app.status}
                      disabled={updatingId === app._id}
                      onChange={(e) => onStatusChange(app._id, e.target.value)}
                      className="text-xs font-medium rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 disabled:opacity-50"
                    >
                      {APPLICATION_STATUSES.map((status) => (
                        <option key={status} value={status}>
                          {status}
                        </option>
                      ))}
                    </select>
                  </div>
                </td>

                <td className="py-3.5 px-4">
                  <div className="flex items-center justify-end gap-1">
                    <button
                      type="button"
                      onClick={() => onView(app)}
                      className="p-1.5 rounded-lg text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 transition-colors"
                      title="View details"
                      aria-label={`View ${app.company}`}
                    >
                      <Eye className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onEdit(app)}
                      className="p-1.5 rounded-lg text-slate-500 hover:text-blue-600 hover:bg-blue-50 transition-colors"
                      title="Edit application"
                      aria-label={`Edit ${app.company}`}
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDelete(app)}
                      className="p-1.5 rounded-lg text-slate-500 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                      title="Delete application"
                      aria-label={`Delete ${app.company}`}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile Card List */}
      <div className="md:hidden divide-y divide-slate-200">
        {applications.map((app) => (
          <div key={app._id} className="p-4 space-y-3">
            <div className="flex items-start justify-between gap-2">
              <div>
                <button
                  type="button"
                  onClick={() => onView(app)}
                  className="font-semibold text-slate-900 hover:text-indigo-600 text-left"
                >
                  {app.company}
                </button>
                <p className="text-xs text-slate-600">{app.role}</p>
              </div>
              <StatusBadge status={app.status} />
            </div>

            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500">
              <span>{app.employmentType}</span>
              <span className="flex items-center gap-1">
                <MapPin className="w-3 h-3" />
                {app.location}
              </span>
              <span className="flex items-center gap-1">
                <Calendar className="w-3 h-3" />
                {formatDate(app.appliedDate)}
              </span>
            </div>

            <div className="flex items-center justify-between pt-1 gap-2">
              <select
                aria-label={`Update status for ${app.company}`}
                value={app.status}
                disabled={updatingId === app._id}
                onChange={(e) => onStatusChange(app._id, e.target.value)}
                className="text-xs font-medium rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-slate-700"
              >
                {APPLICATION_STATUSES.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>

              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => onView(app)}
                  className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100"
                  aria-label="View details"
                >
                  <Eye className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => onEdit(app)}
                  className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100"
                  aria-label="Edit application"
                >
                  <Pencil className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => onDelete(app)}
                  className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50"
                  aria-label="Delete application"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
