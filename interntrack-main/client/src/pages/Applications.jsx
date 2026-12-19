import React, { useState, useEffect, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Search,
  Filter,
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  AlertCircle,
} from 'lucide-react';
import { applicationService, extractErrorMessage } from '../services/api';
import {
  APPLICATION_STATUSES,
  EMPLOYMENT_TYPES,
  SORT_OPTIONS,
} from '../utils/constants';
import { useDebounce } from '../hooks/useDebounce';
import ApplicationTable from '../components/ApplicationTable';
import LoadingSpinner from '../components/LoadingSpinner';
import EmptyState from '../components/EmptyState';
import ConfirmModal from '../components/ConfirmModal';

export default function Applications({
  refreshKey,
  onOpenAdd,
  onEditApplication,
  onViewApplication,
  onNotify,
  onDataMutated,
}) {
  const [searchParams, setSearchParams] = useSearchParams();

  const [applications, setApplications] = useState([]);
  const [pagination, setPagination] = useState({
    total: 0,
    page: 1,
    limit: 10,
    totalPages: 1,
    hasNextPage: false,
    hasPrevPage: false,
  });

  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [statusFilter, setStatusFilter] = useState(
    searchParams.get('status') || 'All'
  );
  const [typeFilter, setTypeFilter] = useState(
    searchParams.get('employmentType') || 'All'
  );
  const [sortIndex, setSortIndex] = useState(0);
  const [page, setPage] = useState(1);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [updatingId, setUpdatingId] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const debouncedSearch = useDebounce(search, 300);

  const fetchApplications = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const sortOption = SORT_OPTIONS[sortIndex] || SORT_OPTIONS[0];
      const params = {
        page,
        limit: 10,
        sortBy: sortOption.sortBy,
        sortOrder: sortOption.sortOrder,
      };
      if (debouncedSearch.trim()) {
        params.search = debouncedSearch.trim();
      }
      if (statusFilter !== 'All') {
        params.status = statusFilter;
      }
      if (typeFilter !== 'All') {
        params.employmentType = typeFilter;
      }

      const response = await applicationService.getAll(params);
      setApplications(response.data);
      setPagination(response.pagination);
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch, statusFilter, typeFilter, sortIndex, page]);

  useEffect(() => {
    fetchApplications();
  }, [fetchApplications, refreshKey]);

  const handleStatusFilterChange = (value) => {
    setStatusFilter(value);
    setPage(1);
    const nextParams = new URLSearchParams(searchParams);
    if (value === 'All') {
      nextParams.delete('status');
    } else {
      nextParams.set('status', value);
    }
    setSearchParams(nextParams, { replace: true });
  };

  const handleResetFilters = () => {
    setSearch('');
    setStatusFilter('All');
    setTypeFilter('All');
    setSortIndex(0);
    setPage(1);
    setSearchParams({}, { replace: true });
  };

  const handleInlineStatusChange = async (id, nextStatus) => {
    setUpdatingId(id);
    try {
      const response = await applicationService.update(id, {
        status: nextStatus,
      });
      setApplications((prev) =>
        prev.map((item) => (item._id === id ? response.data : item))
      );
      onNotify(`Status updated to ${nextStatus}`, 'success');
      onDataMutated();
    } catch (err) {
      onNotify(extractErrorMessage(err), 'error');
    } finally {
      setUpdatingId(null);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await applicationService.remove(deleteTarget._id);
      onNotify(`Deleted application for ${deleteTarget.company}`, 'success');
      setDeleteTarget(null);
      if (applications.length === 1 && page > 1) {
        setPage((p) => p - 1);
      } else {
        fetchApplications();
      }
      onDataMutated();
    } catch (err) {
      onNotify(extractErrorMessage(err), 'error');
    } finally {
      setDeleting(false);
    }
  };

  const hasActiveFilters =
    Boolean(search.trim()) || statusFilter !== 'All' || typeFilter !== 'All';

  return (
    <div className="space-y-5">
      {/* Search, Filters & Sort Toolbar */}
      <div className="bg-white border border-slate-200 rounded-xl p-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3">
          <div className="lg:col-span-5 relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search by company name or job role..."
              aria-label="Search applications"
              className="w-full pl-9 pr-3 py-2 text-sm rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div className="lg:col-span-2 relative">
            <Filter className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <select
              value={statusFilter}
              onChange={(e) => handleStatusFilterChange(e.target.value)}
              aria-label="Filter by status"
              className="w-full pl-9 pr-3 py-2 text-sm rounded-lg border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              <option value="All">All Statuses</option>
              {APPLICATION_STATUSES.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>
          </div>

          <div className="lg:col-span-2">
            <select
              value={typeFilter}
              onChange={(e) => {
                setTypeFilter(e.target.value);
                setPage(1);
              }}
              aria-label="Filter by employment type"
              className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              <option value="All">All Types</option>
              {EMPLOYMENT_TYPES.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>
          </div>

          <div className="lg:col-span-3 flex items-center gap-2">
            <div className="relative flex-1">
              <ArrowUpDown className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <select
                value={sortIndex}
                onChange={(e) => {
                  setSortIndex(Number(e.target.value));
                  setPage(1);
                }}
                aria-label="Sort applications"
                className="w-full pl-9 pr-3 py-2 text-sm rounded-lg border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                {SORT_OPTIONS.map((option, idx) => (
                  <option key={option.label} value={idx}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={handleResetFilters}
                title="Reset filters"
                className="p-2 rounded-lg border border-slate-300 text-slate-600 hover:bg-slate-100"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Results Area */}
      {loading ? (
        <LoadingSpinner label="Fetching applications..." fullPage />
      ) : error ? (
        <div className="bg-white border border-rose-200 rounded-xl p-8 text-center">
          <AlertCircle className="w-9 h-9 text-rose-500 mx-auto mb-2" />
          <h3 className="text-base font-semibold text-slate-900">
            Unable to load applications
          </h3>
          <p className="text-sm text-slate-600 mt-1">{error}</p>
          <button
            type="button"
            onClick={fetchApplications}
            className="mt-4 px-4 py-2 rounded-lg text-sm font-medium bg-indigo-600 text-white hover:bg-indigo-700"
          >
            Retry
          </button>
        </div>
      ) : applications.length === 0 ? (
        hasActiveFilters ? (
          <EmptyState
            title="No matching applications"
            description="No applications match your current search or filter criteria."
            actionLabel="Clear Filters"
            onAction={handleResetFilters}
          />
        ) : (
          <EmptyState
            title="No applications yet"
            description="Start tracking your internship and full-time applications in one organized place."
            actionLabel="Add Application"
            onAction={onOpenAdd}
          />
        )
      ) : (
        <>
          <ApplicationTable
            applications={applications}
            onView={onViewApplication}
            onEdit={onEditApplication}
            onDelete={setDeleteTarget}
            onStatusChange={handleInlineStatusChange}
            updatingId={updatingId}
          />

          {/* Pagination */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-white border border-slate-200 rounded-xl px-4 py-3 text-sm">
            <p className="text-slate-600 text-xs">
              Showing{' '}
              <span className="font-semibold text-slate-900">
                {(pagination.page - 1) * pagination.limit + 1}
              </span>{' '}
              to{' '}
              <span className="font-semibold text-slate-900">
                {Math.min(pagination.page * pagination.limit, pagination.total)}
              </span>{' '}
              of{' '}
              <span className="font-semibold text-slate-900">
                {pagination.total}
              </span>{' '}
              applications
            </p>

            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={!pagination.hasPrevPage}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed"
              >
                <ChevronLeft className="w-4 h-4" />
                Previous
              </button>
              <span className="text-xs font-medium text-slate-600 px-2">
                Page {pagination.page} of {pagination.totalPages}
              </span>
              <button
                type="button"
                disabled={!pagination.hasNextPage}
                onClick={() => setPage((p) => p + 1)}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed"
              >
                Next
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </>
      )}

      <ConfirmModal
        isOpen={Boolean(deleteTarget)}
        title="Delete Application"
        message={
          deleteTarget
            ? `Are you sure you want to delete your ${deleteTarget.role} application at ${deleteTarget.company}? This action cannot be undone.`
            : ''
        }
        loading={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
