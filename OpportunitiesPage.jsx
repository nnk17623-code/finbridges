import React, { useMemo, useState } from 'react';
import {
  Search,
  SlidersHorizontal,
  ArrowRight,
  CalendarClock,
  Bookmark,
  Info,
  RotateCcw,
  GraduationCap,
  MapPin,
} from 'lucide-react';
import { OPPORTUNITY_CATEGORIES, EDUCATION_LEVELS } from '../data/opportunities';
import { INDIAN_STATES } from '../data/defaultProfile';
import { formatDisplayDate, getDaysRemaining } from '../utils/matchingEngine';
import { StatusBadge } from '../components/StatusBadge';
import { getMatchVariant } from '../utils/badgeHelpers';

export default function OpportunitiesPage({
  evaluations,
  savedOpportunities,
  lang,
  t,
  onToggleSave,
  onOpenOpportunity,
}) {
  const [search, setSearch] = useState('');
  const [educationFilter, setEducationFilter] = useState('ALL');
  const [stateFilter, setStateFilter] = useState('ALL');
  const [categoryFilter, setCategoryFilter] = useState('ALL');
  const [sortBy, setSortBy] = useState('match');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return evaluations
      .filter(({ opportunity }) => {
        if (q) {
          const haystack = [
            opportunity.title,
            opportunity.titleTa,
            opportunity.provider,
            opportunity.category,
            opportunity.eligibilitySummary,
            ...opportunity.tags,
          ]
            .join(' ')
            .toLowerCase();
          if (!haystack.includes(q)) return false;
        }

        if (
          educationFilter !== 'ALL' &&
          opportunity.educationLevel !== educationFilter
        ) {
          return false;
        }

        if (stateFilter !== 'ALL') {
          if (
            !opportunity.eligibleStates.includes('All India') &&
            !opportunity.eligibleStates.includes(stateFilter)
          ) {
            return false;
          }
        }

        if (categoryFilter !== 'ALL' && opportunity.category !== categoryFilter) {
          return false;
        }

        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'deadline') {
          return (
            getDaysRemaining(a.opportunity.deadline) -
            getDaysRemaining(b.opportunity.deadline)
          );
        }
        if (sortBy === 'amount') {
          return b.opportunity.amountValue - a.opportunity.amountValue;
        }
        return b.result.matchPercentage - a.result.matchPercentage;
      });
  }, [evaluations, search, educationFilter, stateFilter, categoryFilter, sortBy]);

  const hasActiveFilters =
    search.trim() !== '' ||
    educationFilter !== 'ALL' ||
    stateFilter !== 'ALL' ||
    categoryFilter !== 'ALL';

  const resetFilters = () => {
    setSearch('');
    setEducationFilter('ALL');
    setStateFilter('ALL');
    setCategoryFilter('ALL');
    setSortBy('match');
  };

  return (
    <div className="space-y-6 animate-page-enter">
      {/* Prominent Demo Disclaimer Banner */}
      <div className="flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50/90 px-4 py-3.5 text-xs text-amber-900">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
        <p className="leading-relaxed">
          <strong className="font-bold">{t.demoBadge}:</strong>{' '}
          {lang === 'ta'
            ? 'கீழே காட்டப்பட்டுள்ள அனைத்து உதவித்தொகை மற்றும் நிதி உதவிகளும் விளக்கத்திற்கான கற்பனை மாதிரித் தரவுகள் மட்டுமே. அதிகாரப்பூர்வ அரசுத் திட்டங்கள் அல்ல.'
            : 'All scholarships, grants, benefit amounts, and eligibility criteria below are fictional sample entries created for this hackathon demonstration — not official government schemes.'}
        </p>
      </div>

      {/* Search & Filters Card */}
      <section className="fb-card space-y-4 rounded-2xl p-4 sm:p-5">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              id="opportunity-search"
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t.opportunities.searchPlaceholder}
              className="w-full rounded-xl border border-slate-200 bg-[#F5F7FA] py-2.5 pr-4 pl-10 text-sm font-medium text-[#102447] transition focus:border-[#14B8A6] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#14B8A6]/20"
            />
          </div>

          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-4 lg:w-auto">
            <select
              id="filter-education"
              value={educationFilter}
              onChange={(e) => setEducationFilter(e.target.value)}
              className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-xs font-semibold text-[#102447]"
            >
              <option value="ALL">{t.opportunities.allEducation}</option>
              {EDUCATION_LEVELS.map((lvl) => (
                <option key={lvl} value={lvl}>
                  {lvl}
                </option>
              ))}
            </select>

            <select
              id="filter-state"
              value={stateFilter}
              onChange={(e) => setStateFilter(e.target.value)}
              className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-xs font-semibold text-[#102447]"
            >
              <option value="ALL">{t.opportunities.allStates}</option>
              {INDIAN_STATES.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>

            <select
              id="filter-category"
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-xs font-semibold text-[#102447]"
            >
              <option value="ALL">{t.opportunities.allCategories}</option>
              {OPPORTUNITY_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>

            <select
              id="sort-opportunities"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="rounded-xl border border-slate-200 bg-[#EEF2F8] px-3 py-2.5 text-xs font-bold text-[#102447]"
            >
              <option value="match">{t.opportunities.sortMatch}</option>
              <option value="deadline">{t.opportunities.sortDeadline}</option>
              <option value="amount">{t.opportunities.sortAmount}</option>
            </select>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
          <span className="inline-flex items-center gap-1.5 font-medium">
            <SlidersHorizontal className="h-3.5 w-3.5 text-[#14B8A6]" />
            {lang === 'ta'
              ? `${filtered.length} / ${evaluations.length} மாதிரி வாய்ப்புகள் காட்டப்படுகின்றன`
              : `Showing ${filtered.length} of ${evaluations.length} illustrative demo opportunities`}
          </span>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex items-center gap-1 font-bold text-[#0F766E] hover:underline"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              {t.actions.resetFilters}
            </button>
          )}
        </div>
      </section>

      {/* Opportunity Grid or Empty State */}
      {filtered.length === 0 ? (
        <div className="fb-card flex flex-col items-center justify-center rounded-2xl px-6 py-16 text-center">
          <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
            <Search className="h-7 w-7" />
          </div>
          <h3 className="text-lg font-bold text-[#102447]">
            {t.opportunities.noResultsTitle}
          </h3>
          <p className="mt-1 max-w-md text-sm text-slate-500">
            {t.opportunities.noResultsDesc}
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#102447] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#14B8A6]"
          >
            <RotateCcw className="h-4 w-4" />
            {t.actions.resetFilters}
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
          {filtered.map(({ opportunity, result }) => {
            const isSaved = savedOpportunities.includes(opportunity.id);
            const days = getDaysRemaining(opportunity.deadline);
            const title = lang === 'ta' ? opportunity.titleTa : opportunity.title;
            const summary =
              lang === 'ta' ? opportunity.eligibilitySummaryTa : opportunity.eligibilitySummary;

            return (
              <article
                key={opportunity.id}
                className="fb-card fb-card-hover flex h-full flex-col rounded-2xl p-5"
              >
                {/* Top row: Category + Match % + Bookmark */}
                <div className="mb-3 flex items-start justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <StatusBadge variant="navy">{opportunity.category}</StatusBadge>
                    <StatusBadge variant={getMatchVariant(result.matchPercentage)}>
                      {result.matchPercentage}% {t.opportunities.matchLabel}
                    </StatusBadge>
                  </div>
                  <button
                    type="button"
                    onClick={() => onToggleSave(opportunity.id)}
                    aria-label={isSaved ? 'Remove bookmark' : 'Bookmark opportunity'}
                    className={`rounded-lg p-1.5 transition ${
                      isSaved
                        ? 'bg-[#E6F9F6] text-[#0F766E]'
                        : 'text-slate-400 hover:bg-slate-100 hover:text-[#102447]'
                    }`}
                  >
                    <Bookmark className={`h-4 w-4 ${isSaved ? 'fill-current' : ''}`} />
                  </button>
                </div>

                {/* Title & Provider */}
                <div className="mb-3">
                  <h3 className="text-base font-extrabold leading-snug text-[#102447]">
                    {title}
                  </h3>
                  <p className="mt-0.5 text-[11px] font-medium text-slate-500">
                    {opportunity.provider} ·{' '}
                    <span className="font-semibold text-amber-700">{t.demoShort}</span>
                  </p>
                </div>

                {/* Benefit Amount Highlight */}
                <div className="mb-3 rounded-xl bg-[#F5F7FA] px-3.5 py-2.5">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                    {lang === 'ta' ? 'மாதிரி உதவித் தொகை' : 'Illustrative Benefit'}
                  </p>
                  <p className="text-base font-extrabold text-[#0F766E]">
                    {opportunity.amountLabel}
                  </p>
                </div>

                {/* Summary */}
                <p className="mb-4 line-clamp-2 flex-1 text-xs leading-relaxed text-slate-600">
                  {summary}
                </p>

                {/* Meta chips */}
                <div className="mb-4 flex flex-wrap gap-x-4 gap-y-1.5 text-[11px] font-medium text-slate-500">
                  <span className="inline-flex items-center gap-1">
                    <GraduationCap className="h-3.5 w-3.5 text-[#14B8A6]" />
                    {opportunity.educationLevel}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="h-3.5 w-3.5 text-[#14B8A6]" />
                    {opportunity.eligibleStates.includes('All India')
                      ? 'All India'
                      : opportunity.eligibleStates.length > 2
                      ? `${opportunity.eligibleStates.slice(0, 2).join(', ')} +${
                          opportunity.eligibleStates.length - 2
                        }`
                      : opportunity.eligibleStates.join(', ')}
                  </span>
                </div>

                {/* Mini Readiness Progress */}
                <div className="mb-4">
                  <div className="mb-1 flex items-center justify-between text-[11px]">
                    <span className="font-semibold text-slate-500">
                      {t.readiness.overallScore}
                    </span>
                    <span className="font-bold text-[#102447] tabular-nums">
                      {result.readinessPercentage}% ({result.completedDocs.length}/{result.docs.length}{' '}
                      {t.common.docs})
                    </span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                      className={`readiness-bar-fill h-full rounded-full ${
                        result.readinessPercentage >= 75
                          ? 'bg-[#14B8A6]'
                          : result.readinessPercentage >= 50
                          ? 'bg-amber-400'
                          : 'bg-rose-400'
                      }`}
                      style={{ width: `${result.readinessPercentage}%` }}
                    />
                  </div>
                </div>

                {/* Footer: Deadline & View Details */}
                <div className="flex items-center justify-between gap-2 border-t border-slate-100 pt-3.5">
                  <div className="flex items-center gap-1.5 text-[11px]">
                    <CalendarClock
                      className={`h-3.5 w-3.5 ${
                        days < 0
                          ? 'text-slate-400'
                          : days <= 16
                          ? 'text-rose-500'
                          : 'text-[#14B8A6]'
                      }`}
                    />
                    <span className="font-semibold text-slate-700">
                      {formatDisplayDate(opportunity.deadline, lang)}
                    </span>
                  </div>
                  <button
                    id={`view-opp-${opportunity.id}`}
                    type="button"
                    onClick={() => onOpenOpportunity(opportunity.id)}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[#102447] px-3.5 py-2 text-xs font-bold text-white transition hover:bg-[#14B8A6]"
                  >
                    {t.actions.viewDetails}
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
