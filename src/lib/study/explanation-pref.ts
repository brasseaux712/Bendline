export const EXPLANATION_DRAWER_PREF_KEY = "bendline_explanation_open_v1";

export function loadExplanationDrawerPreference(): boolean {
  if (typeof window === "undefined") return false;
  try {
    return window.localStorage.getItem(EXPLANATION_DRAWER_PREF_KEY) === "open";
  } catch {
    return false;
  }
}

export function saveExplanationDrawerPreference(open: boolean): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(
      EXPLANATION_DRAWER_PREF_KEY,
      open ? "open" : "closed"
    );
  } catch {
    // Ignore storage quota errors in restricted browsing modes
  }
}
