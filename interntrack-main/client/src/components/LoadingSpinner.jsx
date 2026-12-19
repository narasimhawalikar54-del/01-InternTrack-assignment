import React from 'react';
import { Loader2 } from 'lucide-react';

export default function LoadingSpinner({
  label = 'Loading...',
  fullPage = false,
}) {
  return (
    <div
      className={`flex flex-col items-center justify-center gap-3 text-slate-500 ${
        fullPage ? 'min-h-[360px]' : 'py-12'
      }`}
      role="status"
      aria-live="polite"
    >
      <Loader2 className="w-7 h-7 animate-spin text-indigo-600" />
      <p className="text-sm font-medium">{label}</p>
    </div>
  );
}
