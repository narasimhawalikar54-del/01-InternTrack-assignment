export const APPLICATION_STATUSES = [
  'Applied',
  'Assessment',
  'Interview',
  'Selected',
  'Rejected',
];

export const EMPLOYMENT_TYPES = ['Internship', 'Full-time'];

export const STATUS_META = {
  Applied: {
    badgeClass: 'bg-blue-50 text-blue-700 border-blue-200',
    dotClass: 'bg-blue-500',
    chartColor: '#3b82f6',
  },
  Assessment: {
    badgeClass: 'bg-amber-50 text-amber-700 border-amber-200',
    dotClass: 'bg-amber-500',
    chartColor: '#f59e0b',
  },
  Interview: {
    badgeClass: 'bg-indigo-50 text-indigo-700 border-indigo-200',
    dotClass: 'bg-indigo-600',
    chartColor: '#4f46e5',
  },
  Selected: {
    badgeClass: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    dotClass: 'bg-emerald-500',
    chartColor: '#10b981',
  },
  Rejected: {
    badgeClass: 'bg-rose-50 text-rose-700 border-rose-200',
    dotClass: 'bg-rose-500',
    chartColor: '#f43f5e',
  },
};

export const SORT_OPTIONS = [
  { label: 'Newest Applied', sortBy: 'appliedDate', sortOrder: 'desc' },
  { label: 'Oldest Applied', sortBy: 'appliedDate', sortOrder: 'asc' },
  { label: 'Company (A–Z)', sortBy: 'company', sortOrder: 'asc' },
  { label: 'Company (Z–A)', sortBy: 'company', sortOrder: 'desc' },
];
