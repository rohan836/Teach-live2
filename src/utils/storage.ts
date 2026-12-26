import { AppPreferences } from '../types';

const STORAGE_KEY = 'pystudio_v2_prefs';

export const DEFAULT_ROSTER: string[] = Array.from({ length: 40 }, (_, i) => `Slot ${i + 1}`);

export const DEFAULT_PREFS: AppPreferences = {
  wordHints: true,
  textScale: 'md',
  splitPct: 55,
  layoutMode: 'split',
  swapped: false,
  soundOn: true,
  completedLessons: [],
  roster: DEFAULT_ROSTER,
  lessonDrafts: {},
};

export function loadPrefs(): AppPreferences {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PREFS;
    const parsed = JSON.parse(raw) as Partial<AppPreferences>;
    return {
      wordHints: typeof parsed.wordHints === 'boolean' ? parsed.wordHints : DEFAULT_PREFS.wordHints,
      textScale: parsed.textScale === 'sm' || parsed.textScale === 'md' || parsed.textScale === 'lg' ? parsed.textScale : 'md',
      splitPct: typeof parsed.splitPct === 'number' ? Math.min(78, Math.max(22, parsed.splitPct)) : 55,
      layoutMode: parsed.layoutMode === 'explain' || parsed.layoutMode === 'code' || parsed.layoutMode === 'split' ? parsed.layoutMode : 'split',
      swapped: typeof parsed.swapped === 'boolean' ? parsed.swapped : false,
      soundOn: typeof parsed.soundOn === 'boolean' ? parsed.soundOn : true,
      completedLessons: Array.isArray(parsed.completedLessons) ? parsed.completedLessons : [],
      roster: Array.isArray(parsed.roster) && parsed.roster.length === 40 ? parsed.roster : DEFAULT_ROSTER,
      lessonDrafts: parsed.lessonDrafts && typeof parsed.lessonDrafts === 'object' ? parsed.lessonDrafts : {},
    };
  } catch {
    return DEFAULT_PREFS;
  }
}

export function savePrefs(prefs: AppPreferences): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(prefs));
  } catch {
    // ignore storage quota errors
  }
}
