const STORAGE_KEYS = {
  PROFILE: 'finbridge_profile_v1',
  CHECKLISTS: 'finbridge_checklists_v1',
  COMPLETED: 'finbridge_completed_deadlines_v1',
  SAVED: 'finbridge_saved_opps_v1',
  LANG: 'finbridge_lang_v1',
  SELECTED_OPP: 'finbridge_selected_opp_v1',
};

export function loadFromStorage(key, fallback) {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEYS[key]);
    if (!raw) return fallback;
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

export function saveToStorage(key, value) {
  try {
    window.localStorage.setItem(STORAGE_KEYS[key], JSON.stringify(value));
  } catch {
    // Ignore storage quota or private-mode errors in demo
  }
}
