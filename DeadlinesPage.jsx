import React, { useMemo, useState } from 'react';
import {
  CalendarClock,
  CheckCircle2,
  AlertCircle,
  Clock,
  ArrowRight,
  Info,
} from 'lucide-react';
import {
  formatDisplayDate,
  getDeadlineStatus,
  getDaysRemaining,
} from '../utils/matchingEngine';
import { StatusBadge } from '../components/StatusBadge';
import { getDeadlineBadgeProps } from '../utils/badgeHelpers';

export default function DeadlinesPage({
  evaluations,
  completedDeadlines,
  onToggleComplete,
  onOpenOpportunity,
  lang,
  t,
}) {
  const [filter, setFilter] = useState('all');

  const items = useMemo(() => {
    return evaluations
      .map((entry) => ({
        ...entry,
        status: getDeadlineStatus(entry.opportunity, completedDeadlines),
        daysLeft: getDaysRemaining(entry.opportunity.deadline),
      }))
      .sort((a, b) => {
        if (a.status === 'completed' && b.status !== 'completed') return 1;
        if (b.status === 'completed' && a.status !== 'completed') return -1;
        return a.daysLeft - b.daysLeft;
      });
  }, [evaluations, completedDeadlines]);

  const counts = useMemo(
    () => ({
      all: items.length,
      due_soon: items.filter((i) => i.status === 'due_soon').length,
      upcoming: items.filter((i) => i.status === 'upcoming').length,
      completed: items.filter((i) => i.status === 'completed').length,
    }),
    [items]
  );

  const visible = filter === 'all' ? items : items.filter((i) => i.status === filter);

  const tabs = [
    { id: 'all', label: t.deadlines.all, count: counts.all },
    { id: 'due_soon', label: t.deadlines.dueSoon, count: counts.due_soon },
    { id: 'upcoming', label: t.deadlines.upcoming, count: counts.upcoming },
    { id: 'completed', label: t.deadlines.completed, count: counts.completed },
  ];

  return (
    <div className="space-y-6 animate-page-enter">
      {/* Simulated Date Banner */}
      <div className="flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50/90 px-4 py-3.5 text-xs text-amber-900">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
        <p className="leading-relaxed">
          <strong className="font-bold">{t.simulatedDateLabel}:</strong>{' '}
          {t.deadlines.simulatedBanner}
        </p>
      </div>

      {/* Summary Cards */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="fb-card flex items-center justify-between rounded-2xl p-5">
          <div>
            <p className="text-xs font-semibold text-slate-500">{t.deadlines.dueSoon}</p>
            <p className="mt-1 text-3xl font-extrabold text-rose-600 tabular-nums">
              {counts.due_soon}
            </p>
          </div>
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-rose-50 text-rose-600">
            <AlertCircle className="h-5 w-5" />
          </div>
        </div>

        <div className="fb-card flex items-center justify-between rounded-2xl p-5">
          <div>
            <p className="text-xs font-semibold text-slate-500">{t.deadlines.upcoming}</p>
            <p className="mt-1 text-3xl font-extrabold text-[#102447] tabular-nums">
              {counts.upcoming}
            </p>
          </div>
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#EEF2F8] text-[#102447]">
            <Clock className="h-5 w-5" />
          </div>
        </div>

        <div className="fb-card flex items-center justify-between rounded-2xl p-5">
          <div>
            <p className="text-xs font-semibold text-slate-500">{t.deadlines.completed}</p>
            <p className="mt-1 text-3xl font-extrabold text-emerald-600 tabular-nums">
              {counts.completed}
            </p>
          </div>
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
            <CheckCircle2 className="h-5 w-5" />
          </div>
        </div>
      </section>

      {/* Filter Tabs */}
      <div className="flex flex-wrap items-center gap-2">
        {tabs.map((tab) => {
          const active = filter === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id)}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition ${
                active
                  ? 'bg-[#102447] text-white shadow-sm'
                  : 'border border-slate-200 bg-white text-slate-600 hover:border-[#14B8A6] hover:text-[#102447]'
              }`}
            >
              <span>{tab.label}</span>
              <span
                className={`rounded-full px-1.5 py-0.5 text-[10px] ${
                  active ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-600'
                }`}
              >
                {tab.count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Deadline List */}
      {visible.length === 0 ? (
        <div className="fb-card rounded-2xl p-12 text-center">
          <CalendarClock className="mx-auto mb-3 h-10 w-10 text-slate-300" />
          <p className="text-sm font-bold text-[#102447]">
            {lang === 'ta' ? 'இந்த நிலையில் காலக்கெடுகள் இல்லை.' : 'No deadlines in this status yet.'}
          </p>
        </div>
      ) : (
        <section className="space-y-3">
          {visible.map(({ opportunity, result, status, daysLeft }) => {
            const badge = getDeadlineBadgeProps(status, t);
            const title = lang === 'ta' ? opportunity.titleTa : opportunity.title;
            const isCompleted = completedDeadlines.includes(opportunity.id);

            const countdownText =
              status === 'completed'
                ? t.status.completed
                : daysLeft === 0
                ? t.deadlines.dueToday
                : daysLeft < 0
                ? t.deadlines.pastDue
                : `${daysLeft} ${t.deadlines.daysLeft}`;

            return (
              <div
                key={opportunity.id}
                className={`fb-card flex flex-col gap-4 rounded-2xl p-5 transition lg:flex-row lg:items-center lg:justify-between ${
                  status === 'completed' ? 'opacity-85' : ''
                }`}
              >
                <div className="flex min-w-0 items-start gap-4">
                  {/* Date Tile */}
                  <div
                    className={`flex h-14 w-16 shrink-0 flex-col items-center justify-center rounded-xl text-center ${
                      status === 'due_soon'
                        ? 'bg-rose-50 text-rose-700'
                        : status === 'completed'
                        ? 'bg-emerald-50 text-emerald-700'
                        : 'bg-[#EEF2F8] text-[#102447]'
                    }`}
                  >
                    <span className="text-[10px] font-bold uppercase">
                      {new Date(`${opportunity.deadline}T00:00:00`).toLocaleString('en-IN', {
                        month: 'short',
                      })}
                    </span>
                    <span className="text-xl font-extrabold leading-tight tabular-nums">
                      {new Date(`${opportunity.deadline}T00:00:00`).getDate()}
                    </span>
                  </div>

                  <div className="min-w-0 space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-sm font-extrabold text-[#102447] sm:text-base">
                        {title}
                      </h3>
                      <StatusBadge variant={badge.variant}>{badge.label}</StatusBadge>
                    </div>
                    <p className="text-xs text-slate-500">
                      {opportunity.category} · {opportunity.amountLabel} ·{' '}
                      <span className="font-semibold text-[#102447]">
                        {formatDisplayDate(opportunity.deadline, lang)}
                      </span>{' '}
                      ({lang === 'ta' ? 'மாதிரி' : 'Simulated'})
                    </p>
                    <div className="flex flex-wrap items-center gap-4 text-[11px] font-semibold">
                      <span
                        className={
                          status === 'due_soon'
                            ? 'text-rose-600'
                            : status === 'completed'
                            ? 'text-emerald-600'
                            : 'text-[#102447]'
                        }
                      >
                        {countdownText}
                      </span>
                      <span className="text-slate-500">
                        {t.readiness.overallScore}:{' '}
                        <strong className="text-[#0F766E]">
                          {result.readinessPercentage}%
                        </strong>
                      </span>
                      <span className="text-slate-500">
                        {result.completedDocs.length}/{result.docs.length} {t.common.docs}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex shrink-0 flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => onToggleComplete(opportunity.id)}
                    className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-bold transition ${
                      isCompleted
                        ? 'border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                        : 'border-slate-200 bg-white text-[#102447] hover:border-[#14B8A6] hover:text-[#0F766E]'
                    }`}
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    {isCompleted ? t.actions.markedCompleted : t.actions.markComplete}
                  </button>
                  <button
                    type="button"
                    onClick={() => onOpenOpportunity(opportunity.id)}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[#102447] px-3.5 py-2 text-xs font-bold text-white transition hover:bg-[#14B8A6]"
                  >
                    {t.actions.openReadiness}
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </section>
      )}
    </div>
  );
}
