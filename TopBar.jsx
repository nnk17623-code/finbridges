import React from 'react';
import { Menu, CalendarDays, Info } from 'lucide-react';
import { StatusBadge } from './StatusBadge';

export default function TopBar({
  title,
  subtitle,
  lang,
  onToggleLang,
  t,
  onOpenMenu,
}) {
  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6 lg:px-8">
        <div className="flex min-w-0 items-center gap-3">
          <button
            id="mobile-menu-btn"
            type="button"
            onClick={onOpenMenu}
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-slate-200 text-[#102447] hover:bg-slate-100 lg:hidden"
            aria-label="Open navigation menu"
          >
            <Menu className="h-5 w-5" />
          </button>
          <div className="min-w-0">
            <h1 className="text-lg font-extrabold tracking-tight text-[#102447] sm:text-xl">
              {title}
            </h1>
            {subtitle && (
              <p className="hidden text-xs leading-snug text-slate-500 sm:block">
                {subtitle}
              </p>
            )}
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2 sm:gap-3">
          <div className="hidden items-center gap-1.5 rounded-full border border-slate-200 bg-[#F5F7FA] px-3 py-1 text-[11px] font-medium text-slate-600 md:inline-flex">
            <CalendarDays className="h-3.5 w-3.5 text-[#14B8A6]" />
            <span>{t.simulatedDateLabel}</span>
          </div>

          <StatusBadge variant="amber" className="hidden sm:inline-flex">
            <Info className="h-3 w-3" />
            {t.demoBadge}
          </StatusBadge>

          {/* Quick Language Toggle */}
          <div className="flex items-center rounded-lg border border-slate-200 bg-[#F5F7FA] p-0.5">
            <button
              id="lang-en-top"
              type="button"
              onClick={() => onToggleLang('en')}
              className={`rounded-md px-2.5 py-1 text-[11px] font-bold transition ${
                lang === 'en'
                  ? 'bg-[#102447] text-white'
                  : 'text-slate-600 hover:text-[#102447]'
              }`}
            >
              EN
            </button>
            <button
              id="lang-ta-top"
              type="button"
              onClick={() => onToggleLang('ta')}
              className={`rounded-md px-2.5 py-1 text-[11px] font-bold transition ${
                lang === 'ta'
                  ? 'bg-[#102447] text-white'
                  : 'text-slate-600 hover:text-[#102447]'
              }`}
            >
              தமிழ்
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
