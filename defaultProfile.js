export const INDIAN_STATES = [
  'Tamil Nadu',
  'Karnataka',
  'Kerala',
  'Andhra Pradesh',
  'Telangana',
  'Maharashtra',
  'Delhi',
  'Gujarat',
  'West Bengal',
  'Rajasthan',
  'Uttar Pradesh',
  'Other',
];

export const DEGREE_OPTIONS = [
  'B.E. / B.Tech',
  'B.Sc',
  'B.Com',
  'B.A.',
  'BBA',
  'M.E. / M.Tech',
  'M.Sc',
  'MBA',
  'Diploma',
];

export const YEAR_OPTIONS = ['1', '2', '3', '4', '5'];

export const CATEGORY_OPTIONS = [
  'Prefer not to say',
  'General',
  'OBC / BC / MBC',
  'SC',
  'ST',
  'EWS',
];

export const DEFAULT_PROFILE = {
  fullName: 'Ananya Karthik',
  age: '20',
  state: 'Tamil Nadu',
  collegeName: 'Kaveri Institute of Technology (Demo)',
  degree: 'B.E. / B.Tech',
  department: 'Computer Science & Engineering',
  yearOfStudy: '3',
  annualIncome: '260000',
  academicPercentage: '84.5',
  category: 'OBC / BC / MBC',
};

// Prefilled document checklist so judges immediately experience realistic
// partial readiness scores right after opening the Readiness Engine.
export const DEFAULT_CHECKLISTS = {
  'opp-horizon-merit': {
    'doc-bonafide': true,
    'doc-marksheet': true,
    'doc-income': false,
    'doc-bank': true,
    'doc-id': true,
    'doc-sop': false,
  },
  'opp-stem-bridge': {
    'doc-bonafide': true,
    'doc-marksheet': true,
    'doc-income': false,
    'doc-faculty-rec': false,
    'doc-project-brief': true,
  },
  'opp-campus-commute': {
    'doc-bonafide': true,
    'doc-fee-receipt': true,
    'doc-income': false,
    'doc-id': true,
  },
  'opp-digital-laptop': {
    'doc-bonafide': true,
    'doc-marksheet': true,
    'doc-income': false,
    'doc-id': true,
    'doc-bank': false,
  },
};

export const DEFAULT_COMPLETED_DEADLINES = ['opp-alumni-microgrant'];

export const DEFAULT_SAVED_OPPORTUNITIES = [
  'opp-horizon-merit',
  'opp-stem-bridge',
];
