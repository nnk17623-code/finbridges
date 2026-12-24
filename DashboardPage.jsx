import React from 'react';
import {
  ArrowRight,
  Compass,
  ShieldCheck,
  CalendarClock,
  Sparkles,
  UserCircle2,
  CheckCircle2,
  TrendingUp,
  AlertCircle,
} from 'lucide-react';
import { ReadinessRing, MatchBarChart } from '../components/Charts';
import { StatusBadge } from '../components/StatusBadge';
import { getMatchVariant, getDeadlineBadgeProps } from '../utils/badgeHelpers';
import { formatDisplayDate, formatINR, getDeadlineStatus, getDaysRemaining } from '../utils/matchingEngine';

export default function DashboardPage({
  profile,
  evaluations,
  completedDeadlines,
  lang,
  t,
  onNavigate,
  onOpenOpportunity,
}) {
  const sortedByMatch = [...evaluations].sort(
    (a, b) => b.result.matchPercentage - a.result.matchPercentage
  );
  const strongMatches = sortedByMatch.filter((i) => i.result.matchPercentage >= 75);

  const dueSoonList = evaluations
    .filter((i) => getDeadlineStatus(i.opportunity, completedDeadlines) === 'due_soon')
    .sort(
      (a, b) =>
        getDaysRemaining(a.opportunity.deadline) -
        getDaysRemaining(b.opportunity.deadline)
    );

  const upcomingList = evaluations
    .filter((i) => getDeadlineStatus(i.opportunity, completedDeadlines) !== 'completed')
    .sort(
      (a, b) =>
        getDaysRemaining(a.opportunity.deadline) -
        getDaysRemaining(b.opportunity.deadline)
    )
    .slice(0, 4);

  const avgReadiness = Math.round(
    strongMatches.reduce((acc, i) => acc + i.result.readinessPercentage, 0) /
      Math.max(1, strongMatches.length)
  );

  const topOpportunity = sortedByMatch[0];
  const firstName = (profile.fullName || 'Student').split(' ')[0];

  return (
    <div className="space-y-6 animate-page-enter">
      {/* Hero Banner */}
      <section className="relative overflow-hidden rounded-2xl bg-[#102447] p-6 text-white shadow-lg sm:p-8">
        {/* Subtle geometric bridge arc accent */}
        <svg
          viewBox="0 0 420 220"
          className="pointer-events-none absolute -right-12 -bottom-10 h-64 w-auto opacity-20"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M20 220C20 110 105 20 210 20C315 20 400 110 400 220"
            stroke="#14B8A6"
            strokeWidth="22"
            strokeLinecap="round"
          />
          <path
            d="M90 220C90 148 144 90 210 90C276 90 330 148 330 220"
            stroke="#FFFFFF"
            strokeWidth="12"
            strokeLinecap="round"
          />
        </svg>

        <div className="relative z-10 flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-2xl space-y-3">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#14B8A6]/40 bg-[#14B8A6]/15 px-3 py-1 text-[11px] font-semibold tracking-wide text-[#5EEAD4]">
              <Sparkles className="h-3.5 w-3.5" />
              <span>{t.brandSubtitle}</span>
            </div>

            <h2 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
              {t.pages.homeTitle}, {firstName}
            </h2>
            <p className="text-sm font-medium text-slate-200 sm:text-base">
              {t.tagline}
            </p>
            <p className="max-w-xl text-xs leading-relaxed text-slate-300/90">
              {t.disclaimerBanner}
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                id="hero-find-opportunities-btn"
                type="button"
                onClick={() => onNavigate('opportunities')}
                className="inline-flex items-center gap-2 rounded-xl bg-[#14B8A6] px-5 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-[#0D9488]"
              >
                <Compass className="h-4 w-4" />
                {t.actions.findOpportunities}
                <ArrowRight className="h-4 w-4" />
              </button>

              {topOpportunity && (
                <button
                  id="hero-open-readiness-btn"
                  type="button"
                  onClick={() => onOpenOpportunity(topOpportunity.opportunity.id)}
                  className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/10 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-white/15"
                >
                  <ShieldCheck className="h-4 w-4 text-[#5EEAD4]" />
                  {t.actions.openReadiness}
                </button>
              )}
            </div>
          </div>

          {/* Right-side Readiness Ring Snapshot */}
          <div className="flex shrink-0 items-center gap-5 rounded-2xl border border-white/15 bg-white/8 p-5 backdrop-blur-sm">
            <ReadinessRing
              percentage={avgReadiness}
              size={112}
              strokeWidth={10}
              label={t.common.ready}
              dark
            />
            <div className="space-y-1.5">
              <p className="text-xs font-semibold uppercase tracking-wide text-[#5EEAD4]">
                {t.stats.avgReadiness}
              </p>
              <p className="text-sm font-bold text-white">
                {strongMatches.length} {lang === 'ta' ? 'சிறந்த வாய்ப்புகள்' : 'Strong Matches'}
              </p>
              <p className="text-[11px] text-slate-300">
                {profile.degree} · {profile.state}
              </p>
              <p className="text-[11px] text-slate-300">
                {profile.academicPercentage}% · {formatINR(profile.annualIncome)}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* KPI Cards */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[
          {
            label: t.stats.totalOpportunities,
            value: evaluations.length,
            sub: lang === 'ta' ? 'மாதிரித் தரவுத்தொகுப்பு' : 'Illustrative sample set',
            icon: Compass,
            accent: 'bg-[#EEF2F8] text-[#102447]',
            onClick: () => onNavigate('opportunities'),
          },
          {
            label: t.stats.matchedOpportunities,
            value: strongMatches.length,
            sub: lang === 'ta' ? 'சுயவிவர அடிப்படையில்' : 'Based on your profile',
            icon: CheckCircle2,
            accent: 'bg-[#E6F9F6] text-[#0F766E]',
            onClick: () => onNavigate('opportunities'),
          },
          {
            label: t.stats.upcomingDeadlines,
            value: dueSoonList.length,
            sub: lang === 'ta' ? 'மாதிரி காலக்கெடுகள்' : 'Simulated deadlines',
            icon: CalendarClock,
            accent: 'bg-rose-50 text-rose-600',
            onClick: () => onNavigate('deadlines'),
          },
          {
            label: t.stats.avgReadiness,
            value: `${avgReadiness}%`,
            sub: lang === 'ta' ? 'ஆவணங்கள் + பொருத்தம்' : 'Docs + profile fit',
            icon: TrendingUp,
            accent: 'bg-amber-50 text-amber-700',
            onClick: () => onNavigate('readiness'),
          },
        ].map((card) => {
          const Icon = card.icon;
          return (
            <button
              key={card.label}
              type="button"
              onClick={card.onClick}
              className="fb-card fb-card-hover flex items-start justify-between gap-4 rounded-2xl p-5 text-left"
            >
              <div className="min-w-0 space-y-1.5">
                <p className="text-xs font-semibold text-slate-500">{card.label}</p>
                <p className="text-3xl font-extrabold tracking-tight text-[#102447] tabular-nums">
                  {card.value}
                </p>
                <p className="truncate text-[11px] font-medium text-slate-500">{card.sub}</p>
              </div>
              <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${card.accent}`}>
                <Icon className="h-5 w-5" />
              </div>
            </button>
          );
        })}
      </section>

      {/* Main Content Split */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left: Top Matched Opportunities */}
        <section className="fb-card rounded-2xl p-5 sm:p-6 lg:col-span-7">
          <div className="mb-4 flex items-center justify-between gap-3">
            <div>
              <h3 className="text-base font-bold text-[#102447]">
                {lang === 'ta' ? 'உங்களுக்கான சிறந்த வாய்ப்புகள்' : 'Top Matched Opportunities'}
              </h3>
              <p className="text-xs text-slate-500">
                {lang === 'ta'
                  ? 'முழு தயார்நிலை அறிக்கையைப் பார்க்க ஏதேனும் ஒன்றைத் தேர்ந்தெடுக்கவும்.'
                  : 'Select any opportunity to open the Opportunity-to-Readiness Engine.'}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('opportunities')}
              className="shrink-0 text-xs font-bold text-[#0F766E] hover:underline"
            >
              {t.actions.viewAll} →
            </button>
          </div>

          <div className="space-y-3">
            {sortedByMatch.slice(0, 4).map(({ opportunity, result }) => {
              const title = lang === 'ta' ? opportunity.titleTa : opportunity.title;
              return (
                <div
                  key={opportunity.id}
                  className="flex flex-col gap-3 rounded-xl border border-slate-200/80 bg-[#F5F7FA]/60 p-4 transition hover:border-[#14B8A6]/50 hover:bg-white sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h4 className="truncate text-sm font-bold text-[#102447]">{title}</h4>
                      <StatusBadge variant={getMatchVariant(result.matchPercentage)}>
                        {result.matchPercentage}% {t.opportunities.matchLabel}
                      </StatusBadge>
                    </div>
                    <p className="text-xs text-slate-600">
                      {opportunity.amountLabel} · {opportunity.category} ·{' '}
                      <span className="font-medium text-[#102447]">
                        {result.readinessPercentage}% {t.common.ready}
                      </span>
                    </p>
                    <div className="flex items-center gap-2 text-[11px] text-slate-500">
                      <AlertCircle className="h-3.5 w-3.5 text-amber-500" />
                      <span>
                        {result.missingDocs.length > 0
                          ? lang === 'ta'
                            ? `${result.missingDocs.length} ஆவணங்கள் விடுபட்டுள்ளன`
                            : `${result.missingDocs.length} missing document${result.missingDocs.length > 1 ? 's' : ''}`
                          : lang === 'ta'
                          ? 'அனைத்து ஆவணங்களும் தயார்!'
                          : 'All demo documents ready!'}
                      </span>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onOpenOpportunity(opportunity.id)}
                    className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl bg-[#102447] px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-[#14B8A6]"
                  >
                    {t.actions.viewDetails}
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              );
            })}
          </div>
        </section>

        {/* Right: Readiness Chart */}
        <section className="fb-card rounded-2xl p-5 sm:p-6 lg:col-span-5">
          <div className="mb-4">
            <h3 className="text-base font-bold text-[#102447]">
              {lang === 'ta' ? 'தயார்நிலை ஒப்பீடு' : 'Readiness Snapshot'}
            </h3>
            <p className="text-xs text-slate-500">
              {lang === 'ta'
                ? 'விண்ணப்பத் தயார்நிலை = 50% பொருத்தம் + 50% ஆவணங்கள்.'
                : 'Click any bar to inspect criteria and check off documents.'}
            </p>
          </div>
          <MatchBarChart
            items={sortedByMatch.slice(0, 5)}
            onSelect={onOpenOpportunity}
            lang={lang}
          />
        </section>
      </div>

      {/* Bottom Row: Deadlines + Quick Actions */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Upcoming Deadlines Preview */}
        <section className="fb-card rounded-2xl p-5 sm:p-6 lg:col-span-7">
          <div className="mb-4 flex items-center justify-between gap-3">
            <div>
              <h3 className="text-base font-bold text-[#102447]">
                {lang === 'ta' ? 'வரவிருக்கும் மாதிரி காலக்கெடுகள்' : 'Upcoming Demo Deadlines'}
              </h3>
              <p className="text-xs text-slate-500">{t.simulatedDateLabel}</p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('deadlines')}
              className="text-xs font-bold text-[#0F766E] hover:underline"
            >
              {t.actions.viewAll} →
            </button>
          </div>

          <div className="divide-y divide-slate-100">
            {upcomingList.map(({ opportunity, result }) => {
              const status = getDeadlineStatus(opportunity, completedDeadlines);
              const badge = getDeadlineBadgeProps(status, t);
              const days = getDaysRemaining(opportunity.deadline);
              return (
                <div
                  key={opportunity.id}
                  className="flex flex-col gap-2 py-3.5 first:pt-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0">
                    <button
                      type="button"
                      onClick={() => onOpenOpportunity(opportunity.id)}
                      className="truncate text-left text-sm font-semibold text-[#102447] hover:text-[#0F766E]"
                    >
                      {lang === 'ta' ? opportunity.titleTa : opportunity.title}
                    </button>
                    <p className="text-xs text-slate-500">
                      {formatDisplayDate(opportunity.deadline, lang)} ·{' '}
                      <span className="font-medium text-slate-700">
                        {days} {t.deadlines.daysLeft}
                      </span>{' '}
                      · {result.readinessPercentage}% {t.common.ready}
                    </p>
                  </div>
                  <StatusBadge variant={badge.variant}>{badge.label}</StatusBadge>
                </div>
              );
            })}
          </div>
        </section>

        {/* Quick Access Cards */}
        <section className="grid grid-cols-1 gap-4 lg:col-span-5">
          <button
            type="button"
            onClick={() => onNavigate('profile')}
            className="fb-card fb-card-hover flex items-center gap-4 rounded-2xl p-5 text-left"
          >
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#EEF2F8] text-[#102447]">
              <UserCircle2 className="h-6 w-6" />
            </div>
            <div className="min-w-0 flex-1">
              <h4 className="text-sm font-bold text-[#102447]">{t.actions.editProfile}</h4>
              <p className="mt-0.5 text-xs text-slate-500">
                {profile.fullName} · {profile.collegeName}
              </p>
            </div>
            <ArrowRight className="h-4 w-4 shrink-0 text-slate-400" />
          </button>

          <button
            type="button"
            onClick={() => onNavigate('readiness')}
            className="fb-card fb-card-hover flex items-center gap-4 rounded-2xl p-5 text-left"
          >
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#E6F9F6] text-[#0F766E]">
              <ShieldCheck className="h-6 w-6" />
            </div>
            <div className="min-w-0 flex-1">
              <h4 className="text-sm font-bold text-[#102447]">{t.nav.readiness}</h4>
              <p className="mt-0.5 text-xs text-slate-500">
                {lang === 'ta'
                  ? 'தகுதி, விடுபட்ட ஆவணங்கள் மற்றும் அடுத்த படிகள்'
                  : 'Inspect criteria, toggle checklists & see next steps'}
              </p>
            </div>
            <ArrowRight className="h-4 w-4 shrink-0 text-slate-400" />
          </button>

          <button
            type="button"
            onClick={() => onNavigate('assistant')}
            className="flex items-center gap-4 rounded-2xl border border-[#1A3566] bg-gradient-to-br from-[#102447] to-[#1A3566] p-5 text-left text-white shadow-md transition hover:-translate-y-0.5 hover:border-[#14B8A6]/60 hover:shadow-lg"
          >
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#14B8A6]/20 text-[#5EEAD4]">
              <Sparkles className="h-6 w-6" />
            </div>
            <div className="min-w-0 flex-1">
              <h4 className="text-sm font-bold text-white">{t.actions.askAssistant}</h4>
              <p className="mt-0.5 text-xs text-slate-300">
                {lang === 'ta'
                  ? 'விடுபட்ட ஆவணங்கள் மற்றும் காலக்கெடுகளை உடனடியாகக் கேளுங்கள்'
                  : 'Ask about matches, missing docs & readiness tips'}
              </p>
            </div>
            <ArrowRight className="h-4 w-4 shrink-0 text-[#5EEAD4]" />
          </button>
        </section>
      </div>
    </div>
  );
}
