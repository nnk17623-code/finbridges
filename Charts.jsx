import React from 'react';

export function ReadinessRing({
  percentage = 0,
  size = 136,
  strokeWidth = 12,
  label = 'Ready',
  dark = false,
}) {
  const clamped = Math.max(0, Math.min(100, Math.round(percentage)));
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (clamped / 100) * circumference;

  const strokeColor =
    clamped >= 75 ? '#14B8A6' : clamped >= 50 ? '#F59E0B' : '#F43F5E';
  const trackColor = dark ? 'rgba(255,255,255,0.14)' : '#E8EEF5';

  return (
    <div
      className="relative inline-flex shrink-0 items-center justify-center"
      style={{ width: size, height: size }}
      role="img"
      aria-label={`${clamped}% ${label}`}
    >
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={trackColor}
          strokeWidth={strokeWidth}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={strokeColor}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          className="readiness-ring-circle"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
        <span
          className={`text-2xl font-extrabold tracking-tight ${
            dark ? 'text-white' : 'text-[#102447]'
          }`}
          style={{ fontSize: size >= 130 ? '1.85rem' : '1.2rem' }}
        >
          {clamped}%
        </span>
        <span
          className={`text-[11px] font-medium ${
            dark ? 'text-slate-300' : 'text-slate-500'
          }`}
        >
          {label}
        </span>
      </div>
    </div>
  );
}

export function MatchBarChart({ items = [], onSelect, lang = 'en' }) {
  return (
    <div className="space-y-3.5">
      {items.map(({ opportunity, result }) => {
        const title = lang === 'ta' ? opportunity.titleTa : opportunity.title;
        const barColor =
          result.readinessPercentage >= 75
            ? 'bg-[#14B8A6]'
            : result.readinessPercentage >= 50
            ? 'bg-amber-400'
            : 'bg-rose-400';

        return (
          <button
            key={opportunity.id}
            type="button"
            onClick={() => onSelect?.(opportunity.id)}
            className="group block w-full rounded-xl border border-transparent p-2 text-left transition hover:border-[#14B8A6]/30 hover:bg-[#F5F7FA]"
          >
            <div className="mb-1.5 flex items-center justify-between gap-3">
              <span className="truncate text-xs font-semibold text-[#102447] group-hover:text-[#0F766E]">
                {title.replace(' (Demo)', '').replace(' (மாதிரி)', '')}
              </span>
              <span className="shrink-0 text-xs font-bold tabular-nums text-[#102447]">
                {result.readinessPercentage}%
              </span>
            </div>
            <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
              <div
                className={`readiness-bar-fill h-full rounded-full ${barColor}`}
                style={{ width: `${result.readinessPercentage}%` }}
              />
            </div>
            <div className="mt-1 flex items-center justify-between text-[11px] text-slate-500">
              <span>
                {lang === 'ta' ? 'பொருத்தம்' : 'Match'}: {result.matchPercentage}%
              </span>
              <span>
                {lang === 'ta' ? 'ஆவணங்கள்' : 'Docs'}: {result.completedDocs.length}/{result.docs.length}
              </span>
            </div>
          </button>
        );
      })}
    </div>
  );
}
