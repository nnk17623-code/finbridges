import React from 'react';

export default function FinBridgeLogo({ light = false, compact = false }) {
  return (
    <div className="flex items-center gap-2.5 select-none">
      <div
        className={`relative flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
          light ? 'bg-white/10 ring-1 ring-white/15' : 'bg-[#102447]'
        }`}
      >
        <svg viewBox="0 0 40 40" className="h-6 w-6" fill="none" aria-hidden="true">
          <path
            d="M7 27C7 19.27 12.82 13 20 13C27.18 13 33 19.27 33 27"
            stroke="#14B8A6"
            strokeWidth="3.4"
            strokeLinecap="round"
          />
          <path
            d="M12.5 27C12.5 22.03 15.86 18 20 18C24.14 18 27.5 22.03 27.5 27"
            stroke="#FFFFFF"
            strokeWidth="2.6"
            strokeLinecap="round"
          />
          <circle cx="20" cy="26.5" r="2.6" fill="#14B8A6" />
          <line
            x1="6"
            y1="29.5"
            x2="34"
            y2="29.5"
            stroke="#14B8A6"
            strokeWidth="2"
            strokeLinecap="round"
            opacity="0.55"
          />
        </svg>
      </div>
      {!compact && (
        <div className="min-w-0 leading-tight">
          <div className="flex items-center gap-1">
            <span
              className={`text-lg font-extrabold tracking-tight ${
                light ? 'text-white' : 'text-[#102447]'
              }`}
            >
              Fin<span className="text-[#14B8A6]">Bridge</span>
            </span>
          </div>
          <p
            className={`truncate text-[10px] font-medium tracking-wide uppercase ${
              light ? 'text-slate-300/80' : 'text-slate-500'
            }`}
          >
            Student Aid Demo
          </p>
        </div>
      )}
    </div>
  );
}
