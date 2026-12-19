import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Briefcase,
  Send,
  ClipboardCheck,
  CalendarClock,
  Award,
  XCircle,
  ArrowRight,
  Clock,
  Activity,
  AlertCircle,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Cell,
} from 'recharts';
import { applicationService, extractErrorMessage } from '../services/api';
import { STATUS_META } from '../utils/constants';
import { formatDate, formatInterviewCountdown } from '../utils/formatters';
import StatCard from '../components/StatCard';
import StatusBadge from '../components/StatusBadge';
import LoadingSpinner from '../components/LoadingSpinner';
import EmptyState from '../components/EmptyState';

export default function Dashboard({
  refreshKey,
  onOpenAdd,
  onViewApplication,
}) {
  const navigate = useNavigate();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchStats = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const response = await applicationService.getStats();
      setStats(response.data);
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchStats();
  }, [fetchStats, refreshKey]);

  if (loading) {
    return <LoadingSpinner label="Loading dashboard statistics..." fullPage />;
  }

  if (error) {
    return (
      <div className="bg-white border border-rose-200 rounded-xl p-8 text-center max-w-lg mx-auto my-8">
        <AlertCircle className="w-10 h-10 text-rose-500 mx-auto mb-3" />
        <h2 className="text-base font-semibold text-slate-900">
          Could not load dashboard
        </h2>
        <p className="text-sm text-slate-600 mt-1">{error}</p>
        <button
          type="button"
          onClick={fetchStats}
          className="mt-4 px-4 py-2 rounded-lg text-sm font-medium bg-indigo-600 text-white hover:bg-indigo-700"
        >
          Retry
        </button>
      </div>
    );
  }

  const {
    summary,
    statusDistribution,
    activityOverview,
    selectionRejectionStats,
    recentApplications,
    upcomingInterviews,
  } = stats;

  if (summary.total === 0) {
    return (
      <EmptyState
        title="Welcome to InternTrack"
        description="You haven't logged any job or internship applications yet. Add your first application to unlock live dashboard metrics and interview reminders."
        actionLabel="Add First Application"
        onAction={onOpenAdd}
      />
    );
  }

  return (
    <div className="space-y-6">
      {/* KPI Cards */}
      <section aria-label="Application summary">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
          <StatCard
            label="Total"
            value={summary.total}
            icon={Briefcase}
            accent="indigo"
            onClick={() => navigate('/applications')}
          />
          <StatCard
            label="Applied"
            value={summary.applied}
            icon={Send}
            accent="blue"
            onClick={() => navigate('/applications?status=Applied')}
          />
          <StatCard
            label="Assessments"
            value={summary.assessment}
            icon={ClipboardCheck}
            accent="amber"
            onClick={() => navigate('/applications?status=Assessment')}
          />
          <StatCard
            label="Interviews"
            value={summary.interview}
            icon={CalendarClock}
            accent="violet"
            onClick={() => navigate('/applications?status=Interview')}
          />
          <StatCard
            label="Selected"
            value={summary.selected}
            icon={Award}
            accent="emerald"
            onClick={() => navigate('/applications?status=Selected')}
          />
          <StatCard
            label="Rejected"
            value={summary.rejected}
            icon={XCircle}
            accent="rose"
            onClick={() => navigate('/applications?status=Rejected')}
          />
        </div>
      </section>

      {/* Chart + Activity Overview */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white border border-slate-200 rounded-xl p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                Application Status Distribution
              </h2>
              <p className="text-xs text-slate-500">
                Breakdown across all pipeline stages
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigate('/analytics')}
              className="text-xs font-medium text-indigo-600 hover:text-indigo-700 inline-flex items-center gap-1"
            >
              Full Analytics
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={statusDistribution}
                margin={{ top: 10, right: 16, left: -16, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                <XAxis
                  dataKey="status"
                  tick={{ fill: '#475569', fontSize: 12 }}
                  axisLine={{ stroke: '#cbd5e1' }}
                  tickLine={false}
                />
                <YAxis
                  allowDecimals={false}
                  tick={{ fill: '#64748b', fontSize: 12 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  cursor={{ fill: '#f8fafc' }}
                  contentStyle={{
                    borderRadius: '0.75rem',
                    border: '1px solid #e2e8f0',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="count" name="Applications" radius={[6, 6, 0, 0]} maxBarSize={52}>
                  {statusDistribution.map((entry) => (
                    <Cell
                      key={entry.status}
                      fill={STATUS_META[entry.status]?.chartColor || '#4f46e5'}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Activity Overview */}
        <div className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center">
                <Activity className="w-4 h-4" />
              </div>
              <div>
                <h2 className="text-base font-semibold text-slate-900">
                  Activity Overview
                </h2>
                <p className="text-xs text-slate-500">
                  Recent momentum & pipeline health
                </p>
              </div>
            </div>

            <div className="space-y-3">
              <div className="flex items-center justify-between p-3 rounded-lg bg-slate-50 border border-slate-100">
                <span className="text-xs font-medium text-slate-600">
                  Applied in last 7 days
                </span>
                <span className="text-sm font-bold text-slate-900">
                  {activityOverview.last7Days}
                </span>
              </div>

              <div className="flex items-center justify-between p-3 rounded-lg bg-slate-50 border border-slate-100">
                <span className="text-xs font-medium text-slate-600">
                  Applied in last 30 days
                </span>
                <span className="text-sm font-bold text-slate-900">
                  {activityOverview.last30Days}
                </span>
              </div>

              <div className="flex items-center justify-between p-3 rounded-lg bg-slate-50 border border-slate-100">
                <span className="text-xs font-medium text-slate-600">
                  Updated in last 7 days
                </span>
                <span className="text-sm font-bold text-slate-900">
                  {activityOverview.updatedLast7Days}
                </span>
              </div>

              <div className="flex items-center justify-between p-3 rounded-lg bg-indigo-50/70 border border-indigo-100">
                <span className="text-xs font-medium text-indigo-800">
                  Active Pipeline
                </span>
                <span className="text-sm font-bold text-indigo-700">
                  {selectionRejectionStats.activePipeline} roles
                </span>
              </div>
            </div>
          </div>

          <div className="mt-5 pt-4 border-t border-slate-200 grid grid-cols-2 gap-3 text-center">
            <div>
              <p className="text-xs text-slate-500">Interview Rate</p>
              <p className="text-lg font-bold text-indigo-600">
                {selectionRejectionStats.interviewConversionRate}%
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-500">Selection Rate</p>
              <p className="text-lg font-bold text-emerald-600">
                {selectionRejectionStats.selectionRate}%
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Recent Applications & Upcoming Interviews */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Applications */}
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                Recent Applications
              </h2>
              <p className="text-xs text-slate-500">
                Latest roles you have applied to
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigate('/applications')}
              className="text-xs font-medium text-indigo-600 hover:text-indigo-700 inline-flex items-center gap-1"
            >
              View All
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="divide-y divide-slate-100">
            {recentApplications.map((app) => (
              <button
                key={app._id}
                type="button"
                onClick={() => onViewApplication(app)}
                className="w-full py-3 flex items-center justify-between gap-3 text-left hover:bg-slate-50 rounded-lg px-2 -mx-2 transition-colors"
              >
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-slate-900 truncate">
                    {app.company}
                  </p>
                  <p className="text-xs text-slate-500 truncate">
                    {app.role} • {formatDate(app.appliedDate)}
                  </p>
                </div>
                <StatusBadge status={app.status} />
              </button>
            ))}
          </div>
        </div>

        {/* Upcoming Interviews */}
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                Upcoming Interview Reminders
              </h2>
              <p className="text-xs text-slate-500">
                Scheduled interviews from today onward
              </p>
            </div>
            <Clock className="w-4 h-4 text-indigo-500" />
          </div>

          {upcomingInterviews.length === 0 ? (
            <div className="py-10 text-center">
              <p className="text-sm font-medium text-slate-600">
                No upcoming interviews scheduled
              </p>
              <p className="text-xs text-slate-400 mt-1">
                Add an interview date when editing an application to see reminders here.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {upcomingInterviews.map((app) => (
                <button
                  key={app._id}
                  type="button"
                  onClick={() => onViewApplication(app)}
                  className="w-full text-left p-3.5 rounded-xl border border-slate-200 hover:border-indigo-300 hover:bg-indigo-50/30 transition-colors flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-slate-900 truncate">
                      {app.company}
                    </p>
                    <p className="text-xs text-slate-600 truncate">
                      {app.role}
                    </p>
                    <p className="text-xs text-slate-500 mt-1">
                      {formatDate(app.interviewDate)}
                      {app.recruiterName ? ` • ${app.recruiterName}` : ''}
                    </p>
                  </div>
                  <span className="shrink-0 px-2.5 py-1 rounded-full text-xs font-semibold bg-indigo-50 text-indigo-700 border border-indigo-200">
                    {formatInterviewCountdown(app.interviewDate)}
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
