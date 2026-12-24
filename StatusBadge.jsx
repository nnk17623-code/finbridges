import React from 'react';

export function StatusBadge({ variant = 'neutral', children, className = '' }) {
  const styles = {
    teal: 'bg-[#E6F9F6] text-[#0F766E] border-[#99E6DA]',
    navy: 'bg-[#EEF2F8] text-[#102447] border-[#CBD5E1]',
    amber: 'bg-amber-50 text-amber-800 border-amber-200',
    rose: 'bg-rose-50 text-rose-700 border-rose-200',
    emerald: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    neutral: 'bg-slate-100 text-slate-700 border-slate-200',
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold tracking-wide whitespace-nowrap ${styles[variant] || styles.neutral} ${className}`}
    >
      {children}
    </span>
  );
}
