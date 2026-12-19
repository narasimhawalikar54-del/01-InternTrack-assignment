import React from 'react';

const COLOR_VARIANTS = {
  indigo: 'bg-indigo-50 text-indigo-600',
  blue: 'bg-blue-50 text-blue-600',
  amber: 'bg-amber-50 text-amber-600',
  violet: 'bg-violet-50 text-violet-600',
  emerald: 'bg-emerald-50 text-emerald-600',
  rose: 'bg-rose-50 text-rose-600',
};

export default function StatCard({
  label,
  value,
  icon: Icon,
  accent = 'indigo',
  helperText,
  onClick,
}) {
  const accentClass = COLOR_VARIANTS[accent] || COLOR_VARIANTS.indigo;
  const Wrapper = onClick ? 'button' : 'div';

  return (
    <Wrapper
      type={onClick ? 'button' : undefined}
      onClick={onClick}
      className={`w-full text-left bg-white border border-slate-200 rounded-xl p-4 sm:p-5 transition-colors ${
        onClick ? 'hover:border-indigo-300 cursor-pointer' : ''
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-slate-500">
            {label}
          </p>
          <p className="mt-2 text-2xl font-bold text-slate-900 tabular-nums">
            {value}
          </p>
          {helperText && (
            <p className="mt-1 text-xs text-slate-500">{helperText}</p>
          )}
        </div>

        {Icon && (
          <div
            className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${accentClass}`}
          >
            <Icon className="w-5 h-5" />
          </div>
        )}
      </div>
    </Wrapper>
  );
}
