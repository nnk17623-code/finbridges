import React from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  FileWarning,
  ClipboardCheck,
  Sparkles,
  CalendarClock,
  Info,
  ArrowRight,
  Compass,
  CheckCheck,
} from 'lucide-react';
import { ReadinessRing } from '../components/Charts';
import { StatusBadge } from '../components/StatusBadge';
import { getMatchVariant, getDeadlineBadgeProps } from '../utils/badgeHelpers';
import {
  formatDisplayDate,
  getDeadlineStatus,
  getDaysRemaining,
} from '../utils/matchingEngine';

export default function ReadinessEnginePage({
  evaluations,
  selectedOpportunityId,
  onSelectOpportunity,
  onToggleDocument,
  onCheckAllDocuments,
  completedDeadlines,
  onToggleComplete,
  lang,
  t,
  onNavigate,
}) {
  const current =
    evaluations.find((i) => i.opportunity.id === selectedOpportunityId) ||
    evaluations[0];

  if (!current) return null;

  const { opportunity, result } = current;
  const title = lang === 'ta' ? opportunity.titleTa : opportunity.title;
  const summary =
    lang === 'ta' ? opportunity.eligibilitySummaryTa : opportunity.eligibilitySummary;
  const deadlineStatus = getDeadlineStatus(opportunity, completedDeadlines);
  const deadlineBadge = getDeadlineBadgeProps(deadlineStatus, t);
  const daysLeft = getDaysRemaining(opportunity.deadline);
  const isCompleted = completedDeadlines.includes(opportunity.id);

  return (
    <div className="space-y-6 animate-page-enter">
      {/* Top Switcher Bar */}
      <section className="fb-card flex flex-col gap-3 rounded-2xl p-4 sm:flex-row sm:items-center sm:justify-between">
        <button
          type="button"
          onClick={() => onNavigate('opportunities')}
          className="inline-flex items-center gap-1.5 text-xs font-bold text-[#102447] hover:text-[#0F766E]"
        >
          <ArrowLeft className="h-4 w-4" />
          {t.actions.backToFinder}
        </button>

        <div className="flex flex-1 items-center justify-end gap-2.5">
          <label
            htmlFor="readiness-opp-select"
            className="hidden text-xs font-semibold text-slate-500 sm:inline"
          >
            {t.readiness.selectPrompt}:
          </label>
          <select
            id="readiness-opp-select"
            value={opportunity.id}
            onChange={(e) => onSelectOpportunity(e.target.value)}
            className="w-full max-w-md rounded-xl border border-slate-200 bg-[#F5F7FA] px-3.5 py-2 text-xs font-bold text-[#102447] focus:border-[#14B8A6] focus:bg-white"
          >
            {evaluations.map((item) => (
              <option key={item.opportunity.id} value={item.opportunity.id}>
                {(lang === 'ta' ? item.opportunity.titleTa : item.opportunity.title)} —{' '}
                {item.result.matchPercentage}% match
              </option>
            ))}
          </select>
        </div>
      </section>

      {/* Main Engine Hero Summary */}
      <section className="relative overflow-hidden rounded-2xl bg-[#102447] p-6 text-white shadow-lg sm:p-7">
        <div className="relative z-10 flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-2xl space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <StatusBadge variant="teal">{opportunity.category}</StatusBadge>
              <StatusBadge variant={deadlineBadge.variant}>{deadlineBadge.label}</StatusBadge>
              <span className="inline-flex items-center gap-1 rounded-full bg-white/10 px-2.5 py-0.5 text-[11px] font-semibold text-amber-200">
                <Info className="h-3 w-3" />
                {t.demoBadge}
              </span>
            </div>

            <h2 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
              {title}
            </h2>
            <p className="text-xs leading-relaxed text-slate-200 sm:text-sm">
              {summary}
            </p>

            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-1 text-xs text-slate-300">
              <span className="font-bold text-[#5EEAD4]">{opportunity.amountLabel}</span>
              <span className="inline-flex items-center gap-1.5">
                <CalendarClock className="h-3.5 w-3.5 text-[#5EEAD4]" />
                {formatDisplayDate(opportunity.deadline, lang)} (
                {daysLeft >= 0
                  ? `${daysLeft} ${t.deadlines.daysLeft}`
                  : t.deadlines.pastDue}
                )
              </span>
              <span>{opportunity.educationLevel}</span>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                id="toggle-complete-btn"
                type="button"
                onClick={() => onToggleComplete(opportunity.id)}
                className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition ${
                  isCompleted
                    ? 'bg-emerald-500 text-white hover:bg-emerald-600'
                    : 'bg-[#14B8A6] text-white hover:bg-[#0D9488]'
                }`}
              >
                <CheckCircle2 className="h-4 w-4" />
                {isCompleted ? t.actions.markedCompleted : t.actions.markComplete}
              </button>

              <button
                type="button"
                onClick={() => onNavigate('assistant')}
                className="inline-flex items-center gap-1.5 rounded-xl border border-white/20 bg-white/10 px-4 py-2 text-xs font-semibold text-white transition hover:bg-white/15"
              >
                <Sparkles className="h-3.5 w-3.5 text-[#5EEAD4]" />
                {t.actions.askAssistant}
              </button>
            </div>
          </div>

          {/* Score Ring + Dual Bars */}
          <div className="flex shrink-0 flex-col items-center gap-5 rounded-2xl border border-white/15 bg-white/8 p-5 backdrop-blur-sm sm:flex-row">
            <ReadinessRing
              percentage={result.readinessPercentage}
              size={134}
              strokeWidth={12}
              label={t.readiness.overallScore}
              dark
            />

            <div className="w-full min-w-[180px] space-y-4 sm:w-48">
              <div>
                <div className="mb-1 flex items-center justify-between text-xs">
                  <span className="text-slate-300">{t.readiness.matchScore}</span>
                  <span className="font-extrabold text-white tabular-nums">
                    {result.matchPercentage}%
                  </span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-white/15">
                  <div
                    className="readiness-bar-fill h-full rounded-full bg-[#14B8A6]"
                    style={{ width: `${result.matchPercentage}%` }}
                  />
                </div>
                <p className="mt-1 text-[10px] text-slate-400">50% weight</p>
              </div>

              <div>
                <div className="mb-1 flex items-center justify-between text-xs">
                  <span className="text-slate-300">{t.readiness.docScore}</span>
                  <span className="font-extrabold text-white tabular-nums">
                    {result.docCompletionPercentage}%
                  </span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-white/15">
                  <div
                    className="readiness-bar-fill h-full rounded-full bg-amber-400"
                    style={{ width: `${result.docCompletionPercentage}%` }}
                  />
                </div>
                <p className="mt-1 text-[10px] text-slate-400">
                  {result.completedDocs.length}/{result.docs.length} {t.common.docs} · 50% weight
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Illustrative Score Disclaimer */}
      <div className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50/90 px-4 py-3 text-xs text-amber-900">
        <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
        <p className="leading-relaxed">{t.readiness.disclaimer}</p>
      </div>

      {/* Main Analytical Grid: Eligibility Criteria + Interactive Checklist */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left column: 4 Criteria Breakdown Cards */}
        <div className="space-y-5 lg:col-span-7">
          {/* 1. Matched Criteria */}
          <section className="fb-card rounded-2xl p-5">
            <div className="mb-3 flex items-center justify-between">
              <h3 className="flex items-center gap-2 text-sm font-extrabold text-[#102447]">
                <CheckCircle2 className="h-5 w-5 text-emerald-500" />
                {t.readiness.matchedCriteria}
              </h3>
              <StatusBadge variant="emerald">{result.matched.length}</StatusBadge>
            </div>
            <div className="space-y-2.5">
              {result.matched.map((item) => (
                <div
                  key={item.id}
                  className="rounded-xl border border-emerald-100 bg-emerald-50/60 px-3.5 py-2.5"
                >
                  <p className="text-xs font-bold text-emerald-900">
                    {lang === 'ta' ? item.labelTa || item.label : item.label}
                  </p>
                  <p className="mt-0.5 text-xs text-emerald-800/90">
                    {lang === 'ta' ? item.detailTa || item.detail : item.detail}
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* 2. Unmatched Criteria */}
          <section className="fb-card rounded-2xl p-5">
            <div className="mb-3 flex items-center justify-between">
              <h3 className="flex items-center gap-2 text-sm font-extrabold text-[#102447]">
                <XCircle className="h-5 w-5 text-rose-500" />
                {t.readiness.unmatchedCriteria}
              </h3>
              <StatusBadge variant={result.unmatched.length > 0 ? 'rose' : 'emerald'}>
                {result.unmatched.length}
              </StatusBadge>
            </div>
            {result.unmatched.length === 0 ? (
              <p className="rounded-xl bg-[#F5F7FA] px-4 py-3 text-xs font-medium text-emerald-700">
                {t.readiness.noUnmatched}
              </p>
            ) : (
              <div className="space-y-2.5">
                {result.unmatched.map((item) => (
                  <div
                    key={item.id}
                    className="rounded-xl border border-rose-100 bg-rose-50/60 px-3.5 py-2.5"
                  >
                    <p className="text-xs font-bold text-rose-900">
                      {lang === 'ta' ? item.labelTa || item.label : item.label}
                    </p>
                    <p className="mt-0.5 text-xs text-rose-800/90">
                      {lang === 'ta' ? item.detailTa || item.detail : item.detail}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* 3. Needs Verification */}
          <section className="fb-card rounded-2xl p-5">
            <div className="mb-3 flex items-center justify-between">
              <h3 className="flex items-center gap-2 text-sm font-extrabold text-[#102447]">
                <AlertTriangle className="h-5 w-5 text-amber-500" />
                {t.readiness.needsVerification}
              </h3>
              <StatusBadge variant="amber">{result.needsVerification.length}</StatusBadge>
            </div>
            <div className="space-y-2.5">
              {result.needsVerification.map((item) => (
                <div
                  key={item.id}
                  className="rounded-xl border border-amber-100 bg-amber-50/60 px-3.5 py-2.5"
                >
                  <p className="text-xs font-bold text-amber-900">
                    {lang === 'ta' ? item.labelTa || item.label : item.label}
                  </p>
                  <p className="mt-0.5 text-xs text-amber-800/90">
                    {lang === 'ta' ? item.detailTa || item.detail : item.detail}
                  </p>
                </div>
              ))}
            </div>
          </section>
        </div>

        {/* Right column: Missing Docs + Interactive Checklist + Next Steps */}
        <div className="space-y-5 lg:col-span-5">
          {/* 4. Missing Documents Summary */}
          <section className="fb-card rounded-2xl p-5">
            <div className="mb-3 flex items-center justify-between">
              <h3 className="flex items-center gap-2 text-sm font-extrabold text-[#102447]">
                <FileWarning className="h-5 w-5 text-rose-500" />
                {t.readiness.missingDocuments}
              </h3>
              <StatusBadge variant={result.missingDocs.length > 0 ? 'rose' : 'emerald'}>
                {result.missingDocs.length}
              </StatusBadge>
            </div>

            {result.missingDocs.length === 0 ? (
              <div className="flex items-center gap-2 rounded-xl bg-emerald-50 px-3.5 py-3 text-xs font-semibold text-emerald-700">
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                {t.readiness.noMissingDocs}
              </div>
            ) : (
              <ul className="space-y-2">
                {result.missingDocs.map((doc) => (
                  <li
                    key={doc.id}
                    className="flex items-center gap-2.5 rounded-xl border border-rose-100 bg-rose-50/50 px-3 py-2 text-xs font-medium text-rose-900"
                  >
                    <span className="h-2 w-2 shrink-0 rounded-full bg-rose-500" />
                    <span>{lang === 'ta' ? doc.labelTa || doc.label : doc.label}</span>
                  </li>
                ))}
              </ul>
            )}
          </section>

          {/* 5. Interactive Document Checklist */}
          <section id="document-checklist-card" className="fb-card rounded-2xl p-5">
            <div className="mb-2 flex items-center justify-between gap-2">
              <h3 className="flex items-center gap-2 text-sm font-extrabold text-[#102447]">
                <ClipboardCheck className="h-5 w-5 text-[#14B8A6]" />
                {t.readiness.documentChecklist}
              </h3>
              {result.missingDocs.length > 0 && (
                <button
                  type="button"
                  onClick={() => onCheckAllDocuments(opportunity.id, opportunity.documents)}
                  className="inline-flex items-center gap-1 rounded-lg bg-[#E6F9F6] px-2.5 py-1 text-[11px] font-bold text-[#0F766E] transition hover:bg-[#14B8A6] hover:text-white"
                >
                  <CheckCheck className="h-3.5 w-3.5" />
                  {lang === 'ta' ? 'அனைத்தையும் குறி' : 'Check all'}
                </button>
              )}
            </div>
            <p className="mb-4 text-[11px] text-slate-500">{t.readiness.checkHint}</p>

            {/* Progress bar */}
            <div className="mb-4">
              <div className="mb-1 flex items-center justify-between text-xs">
                <span className="font-semibold text-slate-600">
                  {result.completedDocs.length} / {result.docs.length} {t.common.ready}
                </span>
                <span className="font-extrabold text-[#0F766E] tabular-nums">
                  {result.docCompletionPercentage}%
                </span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                <div
                  className="readiness-bar-fill h-full rounded-full bg-[#14B8A6]"
                  style={{ width: `${result.docCompletionPercentage}%` }}
                />
              </div>
            </div>

            <div className="space-y-2.5">
              {result.docs.map((doc) => {
                const checkboxId = `doc-${opportunity.id}-${doc.id}`;
                return (
                  <label
                    key={doc.id}
                    htmlFor={checkboxId}
                    className={`flex cursor-pointer items-center gap-3 rounded-xl border px-3.5 py-3 transition ${
                      doc.checked
                        ? 'border-[#14B8A6]/45 bg-[#E6F9F6]/60'
                        : 'border-slate-200 bg-white hover:border-[#14B8A6]/40 hover:bg-[#F5F7FA]'
                    }`}
                  >
                    <input
                      id={checkboxId}
                      type="checkbox"
                      checked={doc.checked}
                      onChange={() => onToggleDocument(opportunity.id, doc.id)}
                      className="h-4 w-4 shrink-0 cursor-pointer rounded border-slate-300 text-[#14B8A6] accent-[#14B8A6]"
                    />
                    <span
                      className={`flex-1 text-xs font-semibold ${
                        doc.checked
                          ? 'text-[#0F766E] line-through decoration-[#14B8A6]/60'
                          : 'text-[#102447]'
                      }`}
                    >
                      {lang === 'ta' ? doc.labelTa || doc.label : doc.label}
                    </span>
                    <StatusBadge variant={doc.checked ? 'teal' : 'neutral'}>
                      {doc.checked
                        ? lang === 'ta'
                          ? 'தயார்'
                          : 'Ready'
                        : lang === 'ta'
                        ? 'பாக்கி'
                        : 'Pending'}
                    </StatusBadge>
                  </label>
                );
              })}
            </div>
          </section>

          {/* 6. Recommended Next Steps */}
          <section className="fb-card rounded-2xl p-5">
            <div className="mb-3 flex items-center justify-between">
              <h3 className="flex items-center gap-2 text-sm font-extrabold text-[#102447]">
                <Compass className="h-5 w-5 text-[#14B8A6]" />
                {t.readiness.nextSteps}
              </h3>
              <StatusBadge variant={getMatchVariant(result.readinessPercentage)}>
                {result.readinessPercentage}%
              </StatusBadge>
            </div>

            <ol className="space-y-3">
              {result.nextSteps.map((step, index) => {
                const dotColor =
                  step.priority === 'high'
                    ? 'bg-rose-500'
                    : step.priority === 'done'
                    ? 'bg-emerald-500'
                    : 'bg-[#14B8A6]';
                return (
                  <li
                    key={`${step.title}-${index}`}
                    className="flex gap-3 rounded-xl bg-[#F5F7FA] p-3.5"
                  >
                    <span
                      className={`mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[10px] font-bold text-white ${dotColor}`}
                    >
                      {index + 1}
                    </span>
                    <div className="min-w-0 flex-1 space-y-1">
                      <p className="text-xs font-bold text-[#102447]">
                        {lang === 'ta' ? step.titleTa || step.title : step.title}
                      </p>
                      <p className="text-[11px] leading-relaxed text-slate-600">
                        {lang === 'ta' ? step.detailTa || step.detail : step.detail}
                      </p>
                      {step.action === 'opportunities' && (
                        <button
                          type="button"
                          onClick={() => onNavigate('opportunities')}
                          className="inline-flex items-center gap-1 pt-0.5 text-[11px] font-bold text-[#0F766E] hover:underline"
                        >
                          {t.actions.findOpportunities} <ArrowRight className="h-3 w-3" />
                        </button>
                      )}
                      {step.action === 'deadlines' && (
                        <button
                          type="button"
                          onClick={() => onNavigate('deadlines')}
                          className="inline-flex items-center gap-1 pt-0.5 text-[11px] font-bold text-[#0F766E] hover:underline"
                        >
                          {t.nav.deadlines} <ArrowRight className="h-3 w-3" />
                        </button>
                      )}
                    </div>
                  </li>
                );
              })}
            </ol>
          </section>
        </div>
      </div>
    </div>
  );
}
