import { formatDisplayDate, formatINR, getDeadlineStatus, getDaysRemaining } from './matchingEngine';

export const SUGGESTED_PROMPTS = {
  en: [
    'Which opportunities match my profile?',
    'What documents are missing?',
    'How can I improve my application readiness?',
    'What deadlines should I remember?',
    'Explain my top opportunity score',
  ],
  ta: [
    'என் சுயவிவரத்திற்கு எந்த வாய்ப்புகள் பொருந்துகின்றன?',
    'என்ன ஆவணங்கள் விடுபட்டுள்ளன?',
    'என் விண்ணப்ப தயார்நிலையை எவ்வாறு மேம்படுத்துவது?',
    'நான் நினைவில் கொள்ள வேண்டிய காலக்கெடுகள் என்ன?',
    'என் சிறந்த வாய்ப்பின் மதிப்பெண்ணை விளக்கவும்',
  ],
};

/**
 * Deterministic local demo assistant — NO external AI API is called.
 * Responds dynamically using the current profile, matching evaluations, checklists, and deadlines.
 */
export function generateAssistantReply({
  query,
  profile,
  evaluations,
  completedDeadlines,
  lang = 'en',
}) {
  const q = (query || '').toLowerCase();
  const sortedByMatch = [...evaluations].sort(
    (a, b) => b.result.matchPercentage - a.result.matchPercentage
  );
  const strongMatches = sortedByMatch.filter((item) => item.result.matchPercentage >= 75);
  const top = sortedByMatch[0];

  const isMissingDocsIntent =
    q.includes('document') ||
    q.includes('missing') ||
    q.includes('checklist') ||
    q.includes('ஆவணம்') ||
    q.includes('ஆவணங்கள்') ||
    q.includes('விடுப');

  const isDeadlineIntent =
    q.includes('deadline') ||
    q.includes('due') ||
    q.includes('date') ||
    q.includes('when') ||
    q.includes('காலக்கெடு') ||
    q.includes('தேதி');

  const isImproveIntent =
    q.includes('improve') ||
    q.includes('boost') ||
    q.includes('ready') ||
    q.includes('readiness') ||
    q.includes('tips') ||
    q.includes('மேம்படு') ||
    q.includes('தயார்நிலை');

  const isExplainIntent =
    q.includes('explain') ||
    q.includes('score') ||
    q.includes('why') ||
    q.includes('விளக்க') ||
    q.includes('மதிப்பெண்');

  const isMatchIntent =
    q.includes('match') ||
    q.includes('recommend') ||
    q.includes('best') ||
    q.includes('eligible') ||
    q.includes('which') ||
    q.includes('பொருந்த') ||
    q.includes('வாய்ப்பு');

  if (isMissingDocsIntent) {
    const oppsWithMissing = sortedByMatch
      .filter((item) => item.result.missingDocs.length > 0)
      .slice(0, 4);

    if (oppsWithMissing.length === 0) {
      return {
        text:
          lang === 'ta'
            ? 'சிறப்பு! உங்கள் அனைத்து மாதிரி ஆவணப் பட்டியல்களும் முழுமையாகத் தேர்வு செய்யப்பட்டுள்ளன.'
            : 'Great work! You have checked off all required demo documents across every opportunity in your checklist.',
        cards: [],
      };
    }

    const totalUniqueMissing = new Set(
      oppsWithMissing.flatMap((i) =>
        i.result.missingDocs.map((d) => (lang === 'ta' ? d.labelTa || d.label : d.label))
      )
    );

    return {
      text:
        lang === 'ta'
          ? `${profile.fullName || 'மாணவர்'} அவர்களே, உங்கள் முதன்மை வாய்ப்புகளில் இன்னும் சில ஆவணங்கள் விடுபட்டுள்ளன. முதலில் **${[...totalUniqueMissing].slice(0, 3).join(', ')}** ஆகியவற்றைச் சேகரிப்பது பல வாய்ப்புகளின் தயார்நிலையை ஒரே நேரத்தில் உயர்த்தும்.`
          : `Here are the missing documents across your top demo opportunities, ${profile.fullName || 'student'}. Prioritizing **${[...totalUniqueMissing].slice(0, 3).join(', ')}** will boost multiple readiness scores at once:`,
      bullets: oppsWithMissing.map((item) => ({
        title: lang === 'ta' ? item.opportunity.titleTa : item.opportunity.title,
        meta: `${item.result.missingDocs.length} ${lang === 'ta' ? 'ஆவணங்கள் விடுபட்டுள்ளன' : 'missing'} · ${item.result.readinessPercentage}% ${lang === 'ta' ? 'தயார்' : 'ready'}`,
        detail: item.result.missingDocs
          .map((d) => (lang === 'ta' ? d.labelTa || d.label : d.label))
          .join(', '),
        opportunityId: item.opportunity.id,
      })),
    };
  }

  if (isDeadlineIntent) {
    const active = evaluations
      .filter((item) => getDeadlineStatus(item.opportunity, completedDeadlines) !== 'completed')
      .sort(
        (a, b) =>
          getDaysRemaining(a.opportunity.deadline) -
          getDaysRemaining(b.opportunity.deadline)
      )
      .slice(0, 4);

    return {
      text:
        lang === 'ta'
          ? 'மாதிரி குறிப்பு தேதி **டிசம்பர் 24, 2026** அடிப்படையில், நீங்கள் கவனத்தில் கொள்ள வேண்டிய முக்கிய காலக்கெடுகள்:'
          : 'Based on the simulated demo reference date (**Dec 24, 2026**), here are the soonest active deadlines to keep on your radar:',
      bullets: active.map((item) => {
        const days = getDaysRemaining(item.opportunity.deadline);
        return {
          title: lang === 'ta' ? item.opportunity.titleTa : item.opportunity.title,
          meta: `${formatDisplayDate(item.opportunity.deadline, lang)} · ${days} ${lang === 'ta' ? 'நாட்கள்' : 'days left'}`,
          detail:
            lang === 'ta'
              ? `தயார்நிலை: ${item.result.readinessPercentage}% (${item.result.missingDocs.length} ஆவணங்கள் பாக்கி)`
              : `Readiness: ${item.result.readinessPercentage}% (${item.result.missingDocs.length} docs pending)`,
          opportunityId: item.opportunity.id,
        };
      }),
    };
  }

  if (isImproveIntent) {
    const avgReadiness = Math.round(
      strongMatches.reduce((acc, i) => acc + i.result.readinessPercentage, 0) /
        Math.max(1, strongMatches.length)
    );
    const focusOpp =
      strongMatches.find((i) => i.result.missingDocs.length > 0) || top;
    const sampleGain =
      focusOpp.result.docs.length > 0
        ? Math.round((1 / focusOpp.result.docs.length) * 50)
        : 0;

    return {
      text:
        lang === 'ta'
          ? `உங்கள் சிறந்த பொருத்தங்களுக்கான சராசரி தயார்நிலை **${avgReadiness}%**. விரைவாக முன்னேற 3 நடைமுறை வழிகள்:`
          : `Your average readiness across strong matches is currently **${avgReadiness}%**. Because FinBridge weights **profile match (50%)** and **document checklist completion (50%)**, here are 3 fastest ways to improve:`,
      bullets:
        lang === 'ta'
          ? [
              {
                title: '1. விடுபட்ட வருமான / மதிப்பெண் ஆவணங்களைத் தயாராக்கவும்',
                meta: `+${sampleGain}% வரை உயர்வு`,
                detail: `${focusOpp.opportunity.titleTa} பட்டியலில் ஒவ்வொரு ஆவணமும் தயார்நிலையை உடனே உயர்த்தும்.`,
                opportunityId: focusOpp.opportunity.id,
              },
              {
                title: '2. சுயவிவர விவரங்களை முழுமையாகப் பூர்த்தி செய்யவும்',
                meta: 'தெளிவான மதிப்பீடு',
                detail: 'வருமானம், கல்வி மதிப்பெண் மற்றும் கல்லூரி பெயர் முழுமையாக உள்ளதால் "சரிபார்க்க வேண்டியவை" குறையும்.',
              },
              {
                title: '3. விரைவான காலக்கெடுக்களுக்கு முன்னுரிமை அளிக்கவும்',
                meta: 'டிசம்பர் 2026 - ஜனவரி 2027',
                detail: 'அடுத்த 16 நாட்களில் முடியும் வாய்ப்புகளின் ஆவணங்களை முதலில் முடிக்கவும்.',
              },
            ]
          : [
              {
                title: '1. Check off high-impact documents first',
                meta: `~+${sampleGain}% per doc`,
                detail: `In ${focusOpp.opportunity.title}, completing each checklist item boosts your Readiness Score immediately.`,
                opportunityId: focusOpp.opportunity.id,
              },
              {
                title: '2. Keep your Student Profile accurate',
                meta: '50% weight',
                detail: 'Confirm your annual income, percentage, degree, and state so FinBridge reduces "Needs Verification" flags.',
              },
              {
                title: '3. Triage Due Soon opportunities',
                meta: '≤16 demo days',
                detail: 'Focus on strong-match opportunities closing first in early January 2027 (simulated).',
              },
            ],
    };
  }

  if (isExplainIntent && top) {
    return {
      text:
        lang === 'ta'
          ? `உங்கள் சிறந்த வாய்ப்பு **${top.opportunity.titleTa}**: சுயவிவரப் பொருத்தம் **${top.result.matchPercentage}%**, ஆவணத் தயார்நிலை **${top.result.docCompletionPercentage}%**, மொத்த தயார்நிலை **${top.result.readinessPercentage}%**. (குறிப்பு: இது மாதிரி மதிப்பெண் மட்டுமே; அதிகாரப்பூர்வ தகுதி உறுதி அல்ல.)`
          : `For your highest-matching demo opportunity **${top.opportunity.title}**, your **Match Score is ${top.result.matchPercentage}%**, **Document Completion is ${top.result.docCompletionPercentage}%**, and **Overall Readiness is ${top.result.readinessPercentage}%**.`,
      bullets: [
        {
          title: lang === 'ta' ? `பொருந்திய நிபந்தனைகள் (${top.result.matched.length})` : `Matched Criteria (${top.result.matched.length})`,
          meta: '✓',
          detail: top.result.matched
            .map((c) => (lang === 'ta' ? c.labelTa || c.label : c.label))
            .join(', '),
          opportunityId: top.opportunity.id,
        },
        {
          title: lang === 'ta' ? `விடுபட்ட ஆவணங்கள் (${top.result.missingDocs.length})` : `Missing Documents (${top.result.missingDocs.length})`,
          meta: top.result.missingDocs.length > 0 ? 'Action needed' : 'Ready',
          detail:
            top.result.missingDocs.length > 0
              ? top.result.missingDocs
                  .map((d) => (lang === 'ta' ? d.labelTa || d.label : d.label))
                  .join(', ')
              : lang === 'ta'
              ? 'எதுவுமில்லை!'
              : 'None remaining!',
          opportunityId: top.opportunity.id,
        },
      ],
    };
  }

  if (isMatchIntent || !query.trim()) {
    const list = sortedByMatch.slice(0, 4);
    return {
      text:
        lang === 'ta'
          ? `${profile.state || 'உங்கள் மாநிலம்'}, ${profile.degree || 'படிப்பு'} (${profile.academicPercentage || '-'}%), மற்றும் வருமானம் ${formatINR(profile.annualIncome)} அடிப்படையில் **${strongMatches.length} சிறந்த மாதிரி வாய்ப்புகள்** (≥75%) கிடைத்துள்ளன:`
          : `Based on your saved profile (${profile.state || 'State unset'}, ${profile.degree || 'Degree unset'}, ${profile.academicPercentage || '—'}% marks, ${formatINR(profile.annualIncome)} income), you have **${strongMatches.length} strong illustrative matches** (≥75%):`,
      bullets: list.map((item) => ({
        title: lang === 'ta' ? item.opportunity.titleTa : item.opportunity.title,
        meta: `${item.result.matchPercentage}% ${lang === 'ta' ? 'பொருத்தம்' : 'match'} · ${item.opportunity.amountLabel.split(' (')[0]}`,
        detail: `${lang === 'ta' ? 'தயார்நிலை' : 'Readiness'}: ${item.result.readinessPercentage}% · ${item.result.missingDocs.length} ${lang === 'ta' ? 'ஆவணங்கள் பாக்கி' : 'docs pending'}`,
        opportunityId: item.opportunity.id,
      })),
    };
  }

  // Helpful fallback pointing to the real interactive features
  return {
    text:
      lang === 'ta'
        ? `நான் ஒரு உள்ளூர் டெமோ உதவியாளர் (வெளிப்புற AI API இல்லை). உங்கள் சுயவிவரத்தின் அடிப்படையில் தற்போது **${strongMatches.length} சிறந்த வாய்ப்புகள்** உள்ளன. சிறந்த வாய்ப்பு: **${top?.opportunity.titleTa}** (${top?.result.matchPercentage}% பொருத்தம்). கீழே உள்ள பரிந்துரைக்கப்பட்ட கேள்விகளைக் கேட்டுப் பாருங்கள்!`
        : `I'm a local demo assistant running entirely inside your browser (no live AI API). Right now I can see **${strongMatches.length} strong matches** for your profile — led by **${top?.opportunity.title}** (${top?.result.matchPercentage}% match, ${top?.result.readinessPercentage}% ready). Try asking about missing documents, deadlines, or how to boost readiness!`,
    bullets: top
      ? [
          {
            title: lang === 'ta' ? top.opportunity.titleTa : top.opportunity.title,
            meta: `${top.result.matchPercentage}% ${lang === 'ta' ? 'பொருத்தம்' : 'match'}`,
            detail:
              lang === 'ta'
                ? 'தயார்நிலை இயந்திரத்தில் முழு விவரத்தையும் பார்க்க கிளிக் செய்யவும்.'
                : 'Click to inspect full eligibility breakdown and checklist in the Readiness Engine.',
            opportunityId: top.opportunity.id,
          },
        ]
      : [],
  };
}
