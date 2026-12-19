import React from 'react';
import { STATUS_META } from '../utils/constants';

export default function StatusBadge({ status }) {
  const meta = STATUS_META[status] || {
    badgeClass: 'bg-slate-100 text-slate-700 border-slate-200',
    dotClass: 'bg-slate-500',
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium border ${meta.badgeClass}`}
    >
      <span className={`w-1.5 h-1.5 rounded-full ${meta.dotClass}`} />
      {status}
    </span>
  );
}
