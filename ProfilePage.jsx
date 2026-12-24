import React, { useMemo, useState } from 'react';
import {
  Save,
  RotateCcw,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  UserCircle2,
  GraduationCap,
  Wallet,
} from 'lucide-react';
import {
  INDIAN_STATES,
  DEGREE_OPTIONS,
  YEAR_OPTIONS,
  CATEGORY_OPTIONS,
  DEFAULT_PROFILE,
} from '../data/defaultProfile';
import { OPPORTUNITIES } from '../data/opportunities';
import { evaluateOpportunity, formatINR } from '../utils/matchingEngine';
import { ReadinessRing } from '../components/Charts';

export default function ProfilePage({
  profile,
  checklists,
  lang,
  t,
  onSaveProfile,
  onNavigate,
}) {
  const [form, setForm] = useState(profile);
  const [errors, setErrors] = useState({});
  const [savedBanner, setSavedBanner] = useState(false);

  const liveEvaluations = useMemo(
    () =>
      OPPORTUNITIES.map((opp) => ({
        opportunity: opp,
        result: evaluateOpportunity(form, opp, checklists),
      })),
    [form, checklists]
  );

  const strongCount = liveEvaluations.filter((i) => i.result.matchPercentage >= 75).length;
  const partialCount = liveEvaluations.filter(
    (i) => i.result.matchPercentage >= 50 && i.result.matchPercentage < 75
  ).length;
  const avgMatch = Math.round(
    liveEvaluations.reduce((acc, i) => acc + i.result.matchPercentage, 0) /
      Math.max(1, liveEvaluations.length)
  );

  const handleChange = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    setSavedBanner(false);
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: '' }));
    }
  };

  const validate = () => {
    const nextErrors = {};
    if (!form.fullName.trim()) {
      nextErrors.fullName = lang === 'ta' ? 'மாணவர் பெயர் அவசியம்.' : 'Student name is required.';
    }
    const ageNum = Number(form.age);
    if (!form.age || !Number.isFinite(ageNum) || ageNum < 14 || ageNum > 60) {
      nextErrors.age = lang === 'ta' ? 'சரியான வயதை (14–60) உள்ளிடவும்.' : 'Enter a valid age between 14 and 60.';
    }
    if (!form.collegeName.trim()) {
      nextErrors.collegeName = lang === 'ta' ? 'கல்லூரி பெயர் அவசியம்.' : 'College name is required.';
    }
    if (!form.department.trim()) {
      nextErrors.department = lang === 'ta' ? 'துறை பெயர் அவசியம்.' : 'Department is required.';
    }
    const incomeNum = Number(form.annualIncome);
    if (form.annualIncome === '' || !Number.isFinite(incomeNum) || incomeNum < 0) {
      nextErrors.annualIncome =
        lang === 'ta' ? 'சரியான ஆண்டு வருமானத்தை உள்ளிடவும்.' : 'Enter a valid non-negative income.';
    }
    const marksNum = Number(form.academicPercentage);
    if (
      form.academicPercentage === '' ||
      !Number.isFinite(marksNum) ||
      marksNum < 0 ||
      marksNum > 100
    ) {
      nextErrors.academicPercentage =
        lang === 'ta' ? '0 முதல் 100 வரை மதிப்பெண் உள்ளிடவும்.' : 'Enter marks between 0 and 100%.';
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;
    onSaveProfile(form);
    setSavedBanner(true);
  };

  const handleResetPrefill = () => {
    setForm(DEFAULT_PROFILE);
    setErrors({});
    setSavedBanner(false);
    onSaveProfile(DEFAULT_PROFILE);
  };

  const inputBase =
    'w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm font-medium text-[#102447] transition placeholder:text-slate-400 focus:border-[#14B8A6] focus:outline-none focus:ring-2 focus:ring-[#14B8A6]/20';
  const labelBase = 'mb-1.5 block text-xs font-bold text-[#102447]';

  return (
    <div className="space-y-6 animate-page-enter">
      {/* Info Strip */}
      <div className="flex flex-col gap-3 rounded-2xl border border-[#14B8A6]/25 bg-[#E6F9F6]/70 p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#0F766E]" />
          <p className="text-xs leading-relaxed text-[#0F4C46]">
            {t.profile.prefilledNote}
          </p>
        </div>
        <button
          type="button"
          onClick={handleResetPrefill}
          className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl border border-[#0F766E]/25 bg-white px-3 py-1.5 text-xs font-semibold text-[#0F766E] transition hover:bg-[#0F766E] hover:text-white"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          {t.actions.resetDemo}
        </button>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Editable Profile Form */}
        <form
          onSubmit={handleSubmit}
          className="fb-card space-y-6 rounded-2xl p-5 sm:p-7 lg:col-span-8"
          noValidate
        >
          {/* Section 1: Personal */}
          <div className="space-y-4">
            <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
              <UserCircle2 className="h-5 w-5 text-[#14B8A6]" />
              <h2 className="text-sm font-bold uppercase tracking-wide text-[#102447]">
                {lang === 'ta' ? 'தனிப்பட்ட விவரங்கள்' : 'Personal Details'}
              </h2>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label htmlFor="field-fullName" className={labelBase}>
                  {t.profile.fullName} *
                </label>
                <input
                  id="field-fullName"
                  type="text"
                  value={form.fullName}
                  onChange={(e) => handleChange('fullName', e.target.value)}
                  className={inputBase}
                  placeholder="e.g., Ananya Karthik"
                />
                {errors.fullName && (
                  <p className="mt-1 text-xs font-medium text-rose-600">{errors.fullName}</p>
                )}
              </div>

              <div>
                <label htmlFor="field-age" className={labelBase}>
                  {t.profile.age} *
                </label>
                <input
                  id="field-age"
                  type="number"
                  min="14"
                  max="60"
                  value={form.age}
                  onChange={(e) => handleChange('age', e.target.value)}
                  className={inputBase}
                />
                {errors.age && (
                  <p className="mt-1 text-xs font-medium text-rose-600">{errors.age}</p>
                )}
              </div>

              <div>
                <label htmlFor="field-state" className={labelBase}>
                  {t.profile.state} *
                </label>
                <select
                  id="field-state"
                  value={form.state}
                  onChange={(e) => handleChange('state', e.target.value)}
                  className={inputBase}
                >
                  {INDIAN_STATES.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Section 2: Academic */}
          <div className="space-y-4">
            <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
              <GraduationCap className="h-5 w-5 text-[#14B8A6]" />
              <h2 className="text-sm font-bold uppercase tracking-wide text-[#102447]">
                {lang === 'ta' ? 'கல்வி விவரங்கள்' : 'Academic Profile'}
              </h2>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label htmlFor="field-collegeName" className={labelBase}>
                  {t.profile.collegeName} *
                </label>
                <input
                  id="field-collegeName"
                  type="text"
                  value={form.collegeName}
                  onChange={(e) => handleChange('collegeName', e.target.value)}
                  className={inputBase}
                />
                {errors.collegeName && (
                  <p className="mt-1 text-xs font-medium text-rose-600">{errors.collegeName}</p>
                )}
              </div>

              <div>
                <label htmlFor="field-degree" className={labelBase}>
                  {t.profile.degree} *
                </label>
                <select
                  id="field-degree"
                  value={form.degree}
                  onChange={(e) => handleChange('degree', e.target.value)}
                  className={inputBase}
                >
                  {DEGREE_OPTIONS.map((deg) => (
                    <option key={deg} value={deg}>
                      {deg}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="field-department" className={labelBase}>
                  {t.profile.department} *
                </label>
                <input
                  id="field-department"
                  type="text"
                  value={form.department}
                  onChange={(e) => handleChange('department', e.target.value)}
                  className={inputBase}
                />
                {errors.department && (
                  <p className="mt-1 text-xs font-medium text-rose-600">{errors.department}</p>
                )}
              </div>

              <div>
                <label htmlFor="field-yearOfStudy" className={labelBase}>
                  {t.profile.yearOfStudy} *
                </label>
                <select
                  id="field-yearOfStudy"
                  value={form.yearOfStudy}
                  onChange={(e) => handleChange('yearOfStudy', e.target.value)}
                  className={inputBase}
                >
                  {YEAR_OPTIONS.map((yr) => (
                    <option key={yr} value={yr}>
                      {t.common.year} {yr}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="field-academicPercentage" className={labelBase}>
                  {t.profile.academicPercentage} *
                </label>
                <input
                  id="field-academicPercentage"
                  type="number"
                  step="0.1"
                  min="0"
                  max="100"
                  value={form.academicPercentage}
                  onChange={(e) => handleChange('academicPercentage', e.target.value)}
                  className={inputBase}
                />
                {errors.academicPercentage && (
                  <p className="mt-1 text-xs font-medium text-rose-600">
                    {errors.academicPercentage}
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Section 3: Financial & Optional */}
          <div className="space-y-4">
            <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
              <Wallet className="h-5 w-5 text-[#14B8A6]" />
              <h2 className="text-sm font-bold uppercase tracking-wide text-[#102447]">
                {lang === 'ta' ? 'வருமானம் மற்றும் விருப்பத் தகவல்' : 'Financial Context & Optional Info'}
              </h2>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="field-annualIncome" className={labelBase}>
                  {t.profile.annualIncome} *
                </label>
                <input
                  id="field-annualIncome"
                  type="number"
                  min="0"
                  step="5000"
                  value={form.annualIncome}
                  onChange={(e) => handleChange('annualIncome', e.target.value)}
                  className={inputBase}
                />
                <p className="mt-1 text-[11px] text-slate-500">
                  {lang === 'ta' ? 'மாதிரி மதிப்பு' : 'Formatted'}: {formatINR(form.annualIncome)}
                </p>
                {errors.annualIncome && (
                  <p className="mt-1 text-xs font-medium text-rose-600">{errors.annualIncome}</p>
                )}
              </div>

              <div>
                <label htmlFor="field-category" className={labelBase}>
                  {t.profile.category}
                </label>
                <select
                  id="field-category"
                  value={form.category}
                  onChange={(e) => handleChange('category', e.target.value)}
                  className={inputBase}
                >
                  {CATEGORY_OPTIONS.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {savedBanner && (
            <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-semibold text-emerald-800">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              {t.profile.savedSuccess}
            </div>
          )}

          {Object.keys(errors).length > 0 && (
            <div className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-semibold text-rose-700">
              <AlertTriangle className="h-4 w-4 shrink-0" />
              {lang === 'ta'
                ? 'தயவுசெய்து மேலே உள்ள பிழைகளைச் சரிசெய்யவும்.'
                : 'Please correct the highlighted fields before saving.'}
            </div>
          )}

          <div className="flex flex-wrap items-center justify-end gap-3 border-t border-slate-100 pt-4">
            <button
              type="button"
              onClick={() => onNavigate('opportunities')}
              className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-[#102447] transition hover:bg-slate-50"
            >
              {t.actions.findOpportunities}
            </button>
            <button
              id="save-profile-btn"
              type="submit"
              className="inline-flex items-center gap-2 rounded-xl bg-[#102447] px-6 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-[#14B8A6]"
            >
              <Save className="h-4 w-4" />
              {t.actions.saveProfile}
            </button>
          </div>
        </form>

        {/* Live Match Impact Preview */}
        <aside className="space-y-5 lg:col-span-4">
          <div className="fb-card rounded-2xl p-6">
            <h3 className="text-base font-bold text-[#102447]">{t.profile.liveImpact}</h3>
            <p className="mt-1 text-xs leading-relaxed text-slate-500">
              {t.profile.liveImpactDesc}
            </p>

            <div className="my-6 flex justify-center">
              <ReadinessRing
                percentage={avgMatch}
                size={136}
                strokeWidth={12}
                label={lang === 'ta' ? 'சராசரி பொருத்தம்' : 'Avg Match'}
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-xl bg-[#E6F9F6] p-3.5 text-center">
                <p className="text-2xl font-extrabold text-[#0F766E] tabular-nums">
                  {strongCount}
                </p>
                <p className="text-[11px] font-semibold text-[#0F766E]">
                  {t.status.strong}
                </p>
              </div>
              <div className="rounded-xl bg-amber-50 p-3.5 text-center">
                <p className="text-2xl font-extrabold text-amber-700 tabular-nums">
                  {partialCount}
                </p>
                <p className="text-[11px] font-semibold text-amber-700">
                  {t.status.partial}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => onNavigate('opportunities')}
              className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-[#14B8A6] px-4 py-2.5 text-sm font-bold text-white transition hover:bg-[#0D9488]"
            >
              {t.actions.findOpportunities}
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-[#102447] p-5 text-white">
            <p className="text-xs font-bold uppercase tracking-wide text-[#5EEAD4]">
              {lang === 'ta' ? 'சோதனை உதவிக்குறிப்பு' : 'Try Testing the Engine'}
            </p>
            <p className="mt-2 text-xs leading-relaxed text-slate-200">
              {lang === 'ta'
                ? 'படிப்பை "Diploma" அல்லது மாநிலத்தை "Delhi" என மாற்றிச் சேமித்தால், வாய்ப்புப் பொருத்த மதிப்பெண்கள் உடனடியாக மாறுவதைக் காணலாம்.'
                : 'Change Degree to "M.E. / M.Tech", State to "Delhi", or Income to "450000" and click Save Profile to watch the matching engine recalculate live.'}
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}
