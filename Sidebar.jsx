import React from 'react';
import {
  LayoutDashboard,
  UserCircle2,
  Compass,
  ShieldCheck,
  CalendarClock,
  Sparkles,
  X,
  RotateCcw,
} from 'lucide-react';
import FinBridgeLogo from './FinBridgeLogo';

const NAV_ITEMS = [
  { id: 'home', icon: LayoutDashboard, key: 'home' },
  { id: 'profile', icon: UserCircle2, key: 'profile' },
  { id: 'opportunities', icon: Compass, key: 'opportunities' },
  { id: 'readiness', icon: ShieldCheck, key: 'readiness' },
  { id: 'deadlines', icon: CalendarClock, key: 'deadlines' },
  { id: 'assistant', icon: Sparkles, key: 'assistant' },
];

export default function Sidebar({
  activePage,
  onNavigate,
  lang,
  onToggleLang,
  t,
  profile,
  dueSoonCount,
  isOpen,
  onClose,
  onResetDemo,
}) {
  const initials = (profile.fullName || 'FB')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0].toUpperCase())
    .join('');

  const content = (
    <div className="flex h-full flex-col bg-[#102447] text-white">
      {/* Brand Header */}
      <div className="flex items-center justify-between border-b border-white/10 px-5 py-5">
        <button
          type="button"
          onClick={() => {
            onNavigate('home');
            onClose?.();
          }}
          className="text-left"
        >
          <FinBridgeLogo light />
        </button>
        <button
          type="button"
          onClick={onClose}
          className="rounded-lg p-1.5 text-slate-300 hover:bg-white/10 hover:text-white lg:hidden"
          aria-label="Close menu"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 space-y-1.5 overflow-y-auto px-3 py-5" aria-label="Primary navigation">
        {NAV_ITEMS.map(({ id, icon: Icon, key }) => {
          const active = activePage === id;
          return (
            <button
              key={id}
              id={`nav-${id}`}
              type="button"
              onClick={() => {
                onNavigate(id);
                onClose?.();
              }}
              className={`group relative flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition ${
                active
                  ? 'bg-[#14B8A6] text-white shadow-sm'
                  : 'text-slate-300 hover:bg-white/8 hover:text-white'
              }`}
            >
              <Icon
                className={`h-[18px] w-[18px] shrink-0 ${
                  active ? 'text-white' : 'text-slate-400 group-hover:text-[#14B8A6]'
                }`}
              />
              <span className="truncate">{t.nav[key]}</span>
              {id === 'deadlines' && dueSoonCount > 0 && (
                <span
                  className={`ml-auto inline-flex h-5 min-w-[20px] items-center justify-center rounded-full px-1.5 text-[10px] font-bold ${
                    active ? 'bg-white text-[#102447]' : 'bg-rose-500 text-white'
                  }`}
                >
                  {dueSoonCount}
                </span>
              )}
              {id === 'readiness' && !active && (
                <span className="ml-auto h-2 w-2 rounded-full bg-[#14B8A6]/80" />
              )}
            </button>
          );
        })}
      </nav>

      {/* Language Toggle & Student Card */}
      <div className="space-y-3 border-t border-white/10 p-4">
        {/* EN / தமிழ் switcher */}
        <div className="flex items-center rounded-xl bg-white/8 p-1">
          <button
            id="lang-en-sidebar"
            type="button"
            onClick={() => onToggleLang('en')}
            className={`flex-1 rounded-lg py-1.5 text-xs font-semibold transition ${
              lang === 'en'
                ? 'bg-white text-[#102447] shadow-sm'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            English
          </button>
          <button
            id="lang-ta-sidebar"
            type="button"
            onClick={() => onToggleLang('ta')}
            className={`flex-1 rounded-lg py-1.5 text-xs font-semibold transition ${
              lang === 'ta'
                ? 'bg-white text-[#102447] shadow-sm'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            தமிழ்
          </button>
        </div>

        {/* Active Demo Student */}
        <button
          type="button"
          onClick={() => {
            onNavigate('profile');
            onClose?.();
          }}
          className="flex w-full items-center gap-3 rounded-xl bg-white/6 p-2.5 text-left transition hover:bg-white/10"
        >
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#14B8A6]/20 text-xs font-bold text-[#5EEAD4] ring-1 ring-[#14B8A6]/40">
            {initials}
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-xs font-semibold text-white">
              {profile.fullName || 'Demo Student'}
            </p>
            <p className="truncate text-[11px] text-slate-300/80">
              {profile.degree} · {t.common.year} {profile.yearOfStudy}
            </p>
          </div>
        </button>

        {/* Reset Demo Data */}
        <button
          type="button"
          onClick={onResetDemo}
          className="flex w-full items-center justify-center gap-2 rounded-lg py-1.5 text-[11px] font-medium text-slate-400 transition hover:bg-white/5 hover:text-slate-200"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          {t.actions.resetDemo}
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop persistent sidebar */}
      <aside className="hidden h-screen w-[260px] shrink-0 lg:sticky lg:top-0 lg:block">
        {content}
      </aside>

      {/* Mobile slide-over drawer */}
      {isOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-[#0A1730]/60 backdrop-blur-xs"
            onClick={onClose}
            aria-hidden="true"
          />
          <aside className="relative z-10 h-full w-[275px] max-w-[85vw] shadow-2xl">
            {content}
          </aside>
        </div>
      )}
    </>
  );
}
