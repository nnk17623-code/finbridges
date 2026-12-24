import { SIMULATED_TODAY } from '../data/opportunities';

export function formatINR(value) {
  const num = Number(value);
  if (!Number.isFinite(num) || num <= 0) return '₹0';
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(num);
}

export function getDaysRemaining(deadlineStr) {
  const today = new Date(`${SIMULATED_TODAY}T00:00:00`);
  const target = new Date(`${deadlineStr}T00:00:00`);
  const diffMs = target.getTime() - today.getTime();
  return Math.round(diffMs / (1000 * 60 * 60 * 24));
}

export function formatDisplayDate(deadlineStr, lang = 'en') {
  const date = new Date(`${deadlineStr}T00:00:00`);
  return date.toLocaleDateString(lang === 'ta' ? 'ta-IN' : 'en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function getDeadlineStatus(opportunity, completedDeadlines = []) {
  if (completedDeadlines.includes(opportunity.id)) {
    return 'completed';
  }
  const days = getDaysRemaining(opportunity.deadline);
  if (days < 0) return 'completed';
  if (days <= 16) return 'due_soon';
  return 'upcoming';
}

/**
 * Transparent, deterministic Opportunity-to-Readiness Engine.
 * Evaluates a student's profile against an opportunity's illustrative demo rules
 * and blends profile fit (50%) + document readiness (50%) into an overall Readiness Score.
 */
export function evaluateOpportunity(profile, opportunity, checklistMap = {}) {
  const matched = [];
  const unmatched = [];
  const needsVerification = [];

  const age = Number(profile.age);
  const income = Number(profile.annualIncome);
  const marks = Number(profile.academicPercentage);
  const year = String(profile.yearOfStudy || '').trim();
  const state = (profile.state || '').trim();
  const degree = (profile.degree || '').trim();
  const category = (profile.category || '').trim();
  const college = (profile.collegeName || '').trim();

  const criteria = opportunity.criteria;
  let scorePoints = 0;
  let totalPoints = 0;

  // 1. State / Region criterion (Weight: 20)
  totalPoints += 20;
  if (!state) {
    needsVerification.push({
      id: 'state',
      label: 'State / Region',
      detail: 'Add your state in My Profile to verify geographic eligibility.',
      labelTa: 'மாநிலம் / பகுதி',
      detailTa: 'புவியியல் தகுதியை சரிபார்க்க உங்கள் மாநிலத்தை சுயவிவரத்தில் சேர்க்கவும்.',
    });
  } else if (
    opportunity.eligibleStates.includes('All India') ||
    opportunity.eligibleStates.includes(state)
  ) {
    scorePoints += 20;
    matched.push({
      id: 'state',
      label: 'State / Region',
      detail: `${state} is included in the eligible demo regions (${opportunity.eligibleStates.join(', ')}).`,
      labelTa: 'மாநிலம் / பகுதி',
      detailTa: `${state} தகுதியான மாதிரி மாநிலங்களில் உள்ளது.`,
    });
  } else {
    unmatched.push({
      id: 'state',
      label: 'State / Region',
      detail: `Your state (${state}) is outside the illustrative region list (${opportunity.eligibleStates.join(', ')}).`,
      labelTa: 'மாநிலம் / பகுதி',
      detailTa: `உங்கள் மாநிலம் (${state}) மாதிரி பட்டியலில் இல்லை (${opportunity.eligibleStates.join(', ')}).`,
    });
  }

  // 2. Degree / Education Level criterion (Weight: 20)
  totalPoints += 20;
  if (!degree) {
    needsVerification.push({
      id: 'degree',
      label: 'Degree Program',
      detail: 'Select your current degree in My Profile.',
      labelTa: 'பட்டப் படிப்பு',
      detailTa: 'சுயவிவரத்தில் உங்கள் தற்போதைய படிப்பைத் தேர்ந்தெடுக்கவும்.',
    });
  } else if (opportunity.eligibleDegrees.includes(degree)) {
    scorePoints += 20;
    matched.push({
      id: 'degree',
      label: 'Degree Program',
      detail: `${degree} matches this opportunity's eligible degree track.`,
      labelTa: 'பட்டப் படிப்பு',
      detailTa: `${degree} இந்த வாய்ப்பிற்குத் தகுதியானது.`,
    });
  } else {
    unmatched.push({
      id: 'degree',
      label: 'Degree Program',
      detail: `Listed for ${opportunity.eligibleDegrees.slice(0, 3).join(', ')}${opportunity.eligibleDegrees.length > 3 ? ' & more' : ''}, not ${degree}.`,
      labelTa: 'பட்டப் படிப்பு',
      detailTa: `இந்த வாய்ப்பு ${degree} படிப்பிற்குப் பதிலாக வேறு படிப்புகளுக்கானது.`,
    });
  }

  // 3. Academic Marks criterion (Weight: 20)
  totalPoints += 20;
  if (!profile.academicPercentage || !Number.isFinite(marks)) {
    needsVerification.push({
      id: 'marks',
      label: 'Academic Performance',
      detail: `Minimum illustrative score is ${criteria.minMarks}%. Add your marks to evaluate.`,
      labelTa: 'கல்வி மதிப்பெண்',
      detailTa: `குறைந்தபட்ச மாதிரி மதிப்பெண் ${criteria.minMarks}%. மதிப்பிட உங்கள் மதிப்பெண்ணைச் சேர்க்கவும்.`,
    });
  } else if (marks >= criteria.minMarks) {
    scorePoints += 20;
    matched.push({
      id: 'marks',
      label: 'Academic Performance',
      detail: `Your ${marks}% meets the illustrative ${criteria.minMarks}% minimum.`,
      labelTa: 'கல்வி மதிப்பெண்',
      detailTa: `உங்கள் ${marks}% மதிப்பெண் குறைந்தபட்ச ${criteria.minMarks}% தேவையைப் பூர்த்தி செய்கிறது.`,
    });
  } else {
    const gap = (criteria.minMarks - marks).toFixed(1);
    unmatched.push({
      id: 'marks',
      label: 'Academic Performance',
      detail: `${marks}% is ${gap}% below the illustrative ${criteria.minMarks}% benchmark.`,
      labelTa: 'கல்வி மதிப்பெண்',
      detailTa: `${marks}% மதிப்பெண் மாதிரி தேவையான ${criteria.minMarks}% விட ${gap}% குறைவாக உள்ளது.`,
    });
  }

  // 4. Annual Family Income criterion (Weight: 20)
  totalPoints += 20;
  if (!profile.annualIncome || !Number.isFinite(income)) {
    needsVerification.push({
      id: 'income',
      label: 'Annual Family Income',
      detail: `Illustrative ceiling is ${formatINR(criteria.maxIncome)}. Add income to check fit.`,
      labelTa: 'ஆண்டு குடும்ப வருமானம்',
      detailTa: `மாதிரி வருமான உச்சவரம்பு ${formatINR(criteria.maxIncome)}. சரிபார்க்க வருமானத்தை உள்ளிடவும்.`,
    });
  } else if (income <= criteria.maxIncome) {
    scorePoints += 20;
    matched.push({
      id: 'income',
      label: 'Annual Family Income',
      detail: `${formatINR(income)} is within the illustrative limit of ${formatINR(criteria.maxIncome)}.`,
      labelTa: 'ஆண்டு குடும்ப வருமானம்',
      detailTa: `${formatINR(income)} வருமானம் மாதிரி உச்சவரம்பான ${formatINR(criteria.maxIncome)} உள்ளே உள்ளது.`,
    });
    // Flag near-threshold income for careful verification
    if (income >= criteria.maxIncome * 0.85) {
      needsVerification.push({
        id: 'income-verify',
        label: 'Income Threshold Buffer',
        detail: `Your income is close to the ${formatINR(criteria.maxIncome)} cap — keep an updated certificate ready.`,
        labelTa: 'வருமான வரம்பு சரிபார்ப்பு',
        detailTa: `உங்கள் வருமானம் ${formatINR(criteria.maxIncome)} வரம்பிற்கு அருகில் உள்ளது — புதுப்பிக்கப்பட்ட சான்றிதழைத் தயாராக வைக்கவும்.`,
      });
    }
  } else {
    unmatched.push({
      id: 'income',
      label: 'Annual Family Income',
      detail: `${formatINR(income)} exceeds the illustrative ceiling of ${formatINR(criteria.maxIncome)}.`,
      labelTa: 'ஆண்டு குடும்ப வருமானம்',
      detailTa: `${formatINR(income)} வருமானம் மாதிரி உச்சவரம்பான ${formatINR(criteria.maxIncome)} விட அதிகம்.`,
    });
  }

  // 5. Year of Study criterion (Weight: 10)
  totalPoints += 10;
  if (!year) {
    needsVerification.push({
      id: 'year',
      label: 'Year of Study',
      detail: 'Specify your current year of study in My Profile.',
      labelTa: 'படிக்கும் ஆண்டு',
      detailTa: 'சுயவிவரத்தில் நீங்கள் படிக்கும் ஆண்டைக் குறிப்பிடவும்.',
    });
  } else if (criteria.allowedYears.includes(year)) {
    scorePoints += 10;
    matched.push({
      id: 'year',
      label: 'Year of Study',
      detail: `Year ${year} is eligible under this demo guideline (Years ${criteria.allowedYears.join(', ')}).`,
      labelTa: 'படிக்கும் ஆண்டு',
      detailTa: `${year} ஆம் ஆண்டு இந்த மாதிரி வழிகாட்டுதலில் தகுதியானது.`,
    });
  } else {
    unmatched.push({
      id: 'year',
      label: 'Year of Study',
      detail: `Currently in Year ${year}; demo rule targets Years ${criteria.allowedYears.join(', ')}.`,
      labelTa: 'படிக்கும் ஆண்டு',
      detailTa: `தற்போது ${year} ஆம் ஆண்டு; இந்த மாதிரி வாய்ப்பு ஆண்டுகள் ${criteria.allowedYears.join(', ')} மட்டுமே.`,
    });
  }

  // 6. Age range criterion (Weight: 5)
  totalPoints += 5;
  if (!profile.age || !Number.isFinite(age)) {
    needsVerification.push({
      id: 'age',
      label: 'Age Requirement',
      detail: `Enter your age to verify the ${criteria.minAge}–${criteria.maxAge} demo range.`,
      labelTa: 'வயது வரம்பு',
      detailTa: `${criteria.minAge}–${criteria.maxAge} மாதிரி வயது வரம்பை சரிபார்க்க வயதை உள்ளிடவும்.`,
    });
  } else if (age >= criteria.minAge && age <= criteria.maxAge) {
    scorePoints += 5;
    matched.push({
      id: 'age',
      label: 'Age Requirement',
      detail: `Age ${age} fits within the illustrative ${criteria.minAge}–${criteria.maxAge} range.`,
      labelTa: 'வயது வரம்பு',
      detailTa: `வயது ${age}, ${criteria.minAge}–${criteria.maxAge} மாதிரி வரம்பிற்குள் உள்ளது.`,
    });
  } else {
    unmatched.push({
      id: 'age',
      label: 'Age Requirement',
      detail: `Age ${age} is outside the illustrative ${criteria.minAge}–${criteria.maxAge} range.`,
      labelTa: 'வயது வரம்பு',
      detailTa: `வயது ${age}, ${criteria.minAge}–${criteria.maxAge} மாதிரி வரம்பிற்கு வெளியே உள்ளது.`,
    });
  }

  // 7. Category (Optional) criterion (Weight: 5)
  totalPoints += 5;
  if (criteria.allowedCategories === 'Any') {
    scorePoints += 5;
    matched.push({
      id: 'category',
      label: 'Category (Optional)',
      detail: 'Open to students across all categories in this illustrative dataset.',
      labelTa: 'வகுப்பு (விருப்பம்)',
      detailTa: 'இந்த மாதிரி தரவில் அனைத்து வகுப்பு மாணவர்களுக்கும் திறந்துள்ளது.',
    });
  } else if (!category || category === 'Prefer not to say') {
    scorePoints += 2;
    needsVerification.push({
      id: 'category',
      label: 'Category Verification (Optional)',
      detail: `This sample rule considers ${criteria.allowedCategories.join(', ')}. Update optional category only if applicable.`,
      labelTa: 'வகுப்பு சரிபார்ப்பு (விருப்பம்)',
      detailTa: `இந்த மாதிரி விதி ${criteria.allowedCategories.join(', ')} வகுப்புகளைக் கருதுகிறது.`,
    });
  } else if (criteria.allowedCategories.includes(category)) {
    scorePoints += 5;
    matched.push({
      id: 'category',
      label: 'Category (Optional)',
      detail: `Your selected optional category (${category}) aligns with this demo criterion.`,
      labelTa: 'வகுப்பு (விருப்பம்)',
      detailTa: `தேர்ந்தெடுத்த வகுப்பு (${category}) இந்த மாதிரி விதிக்குப் பொருந்துகிறது.`,
    });
  } else {
    unmatched.push({
      id: 'category',
      label: 'Category (Optional)',
      detail: `Sample rule prioritizes ${criteria.allowedCategories.join(', ')}; current selection is ${category}.`,
      labelTa: 'வகுப்பு (விருப்பம்)',
      detailTa: `மாதிரி விதி ${criteria.allowedCategories.join(', ')} ஆகியவற்றுக்கு முன்னுரிமை அளிக்கிறது.`,
    });
  }

  // Add institutional / program verification items
  if (!college) {
    needsVerification.push({
      id: 'college',
      label: 'Institution Name',
      detail: 'Add your college name so bonafide requirements can be confirmed.',
      labelTa: 'கல்லூரி பெயர்',
      detailTa: 'போனஃபைட் தேவைகளை உறுதிப்படுத்த கல்லூரி பெயரைச் சேர்க்கவும்.',
    });
  }

  criteria.verificationNotes.forEach((note, idx) => {
    needsVerification.push({
      id: `note-${idx}`,
      label: 'Document & Review Check',
      detail: note,
      labelTa: 'ஆவணம் மற்றும் சரிபார்ப்பு',
      detailTa: note,
    });
  });

  const matchPercentage = Math.round((scorePoints / totalPoints) * 100);

  // Evaluate documents
  const checkedState = checklistMap[opportunity.id] || {};
  const docs = opportunity.documents.map((doc) => ({
    ...doc,
    checked: Boolean(checkedState[doc.id]),
  }));
  const completedDocs = docs.filter((d) => d.checked);
  const missingDocs = docs.filter((d) => !d.checked);
  const docCompletionPercentage =
    docs.length > 0 ? Math.round((completedDocs.length / docs.length) * 100) : 100;

  // Overall Readiness = 50% profile match + 50% document checklist readiness
  const readinessPercentage = Math.round(
    matchPercentage * 0.5 + docCompletionPercentage * 0.5
  );

  // Build actionable next steps
  const nextSteps = [];
  if (missingDocs.length > 0) {
    nextSteps.push({
      priority: 'high',
      title: `Gather ${missingDocs.length} missing document${missingDocs.length > 1 ? 's' : ''}`,
      titleTa: `விடுபட்ட ${missingDocs.length} ஆவணங்களைச் சேகரிக்கவும்`,
      detail: `Prioritize: ${missingDocs
        .slice(0, 2)
        .map((d) => d.label)
        .join(' and ')}${missingDocs.length > 2 ? ` (+${missingDocs.length - 2} more)` : ''}.`,
      detailTa: `முன்னுரிமை: ${missingDocs
        .slice(0, 2)
        .map((d) => d.labelTa || d.label)
        .join(', ')}.`,
      action: 'checklist',
    });
  } else {
    nextSteps.push({
      priority: 'done',
      title: 'All demo checklist documents marked ready',
      titleTa: 'அனைத்து மாதிரி ஆவணங்களும் தயாராகக் குறிக்கப்பட்டுள்ளன',
      detail: 'Double-check file clarity, signatures, and dates before any real-world submission.',
      detailTa: 'சமர்ப்பிப்பதற்கு முன் கையொப்பம் மற்றும் தேதியை மறுபரிசீலனை செய்யவும்.',
      action: 'checklist',
    });
  }

  if (unmatched.length > 0) {
    nextSteps.push({
      priority: 'medium',
      title: 'Review unmatched eligibility criteria',
      titleTa: 'பொருந்தாத தகுதி நிபந்தனைகளைப் பார்க்கவும்',
      detail: `Check ${unmatched[0].label} — or explore higher-matching opportunities in Opportunity Finder.`,
      detailTa: `${unmatched[0].labelTa || unmatched[0].label} என்பதைப் பார்க்கவும் அல்லது வேறு வாய்ப்புகளைத் தேடவும்.`,
      action: 'opportunities',
    });
  }

  const daysRemaining = getDaysRemaining(opportunity.deadline);
  if (daysRemaining >= 0 && daysRemaining <= 16) {
    nextSteps.push({
      priority: 'high',
      title: `Plan submission within ${daysRemaining} simulated days`,
      titleTa: `${daysRemaining} மாதிரி நாட்களுக்குள் விண்ணப்பத்தைத் திட்டமிடவும்`,
      detail: `This demo deadline (${formatDisplayDate(opportunity.deadline)}) is marked Due Soon. Set a reminder in Deadline Tracker.`,
      detailTa: `இந்த மாதிரி காலக்கெடு (${formatDisplayDate(opportunity.deadline)}) விரைவில் முடிவடைய உள்ளது.`,
      action: 'deadlines',
    });
  } else if (daysRemaining > 16) {
    nextSteps.push({
      priority: 'low',
      title: 'Track your demo deadline timeline',
      titleTa: 'காலக்கெடு அட்டவணையைக் கண்காணிக்கவும்',
      detail: `You have ${daysRemaining} simulated days until ${formatDisplayDate(opportunity.deadline)}. Prepare documents steadily.`,
      detailTa: `${formatDisplayDate(opportunity.deadline)} வரை ${daysRemaining} மாதிரி நாட்கள் உள்ளன.`,
      action: 'deadlines',
    });
  }

  if (missingDocs.length === 0 && unmatched.length === 0) {
    nextSteps.push({
      priority: 'low',
      title: 'Mark demo application as completed',
      titleTa: 'மாதிரி விண்ணப்பத்தை நிறைவடைந்ததாகக் குறிக்கவும்',
      detail: 'Your demo profile and document list are 100% aligned. You can mark this opportunity complete.',
      detailTa: 'உங்கள் சுயவிவரமும் ஆவணங்களும் முழுமையாகத் தயாராக உள்ளன.',
      action: 'complete',
    });
  }

  return {
    matchPercentage,
    docCompletionPercentage,
    readinessPercentage,
    matched,
    unmatched,
    needsVerification,
    docs,
    completedDocs,
    missingDocs,
    nextSteps,
    daysRemaining,
  };
}
