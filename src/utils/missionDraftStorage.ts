import { SchoolYear } from '../types/browser';

export type MissionStage = 'exemplo' | 'atividade' | 'desafio';

export interface MissionAttemptDraft {
  stage: MissionStage;
  activityValidated: boolean;
  isRedoAttempt: boolean;
  challengeSelectedOption: number | null;
  challengeStatus: 'idle' | 'correct' | 'wrong';
  activityState: Record<string, unknown>;
  updatedAt: number;
}

export const PROGRESS_STORAGE_KEY = 'chrome_kids_escola_progress_v1';
export const STUDENT_YEAR_STORAGE_KEY = 'chrome_kids_selected_year_v1';
export const MISSION_DRAFTS_STORAGE_KEY = 'chrome_kids_mission_drafts_v1';
export const SVG_NOTEBOOK_STORAGE_KEY = 'chrome_kids_svg_notebook_v1';
export const THEME_STORAGE_KEY = 'chrome_kids_theme_v1';

export type ThemeMode = 'light' | 'dark';

export function loadSavedTheme(): ThemeMode {
  try {
    const raw = window.localStorage.getItem(THEME_STORAGE_KEY);
    if (raw === 'dark' || raw === 'light') return raw;
  } catch {
    // Ignora falhas de acesso ao localStorage
  }
  return 'light';
}

export function saveTheme(theme: ThemeMode): void {
  try {
    window.localStorage.setItem(THEME_STORAGE_KEY, theme);
  } catch {
    // Ignora falhas de quota
  }
}

export function isValidSchoolYear(value: unknown): value is SchoolYear {
  return value === 1 || value === 2 || value === 3 || value === 4 || value === 5;
}

export function loadSavedSchoolYear(): SchoolYear | null {
  try {
    const raw = window.localStorage.getItem(STUDENT_YEAR_STORAGE_KEY);
    if (!raw) return null;
    const parsed = Number(raw);
    return isValidSchoolYear(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

export function saveSchoolYear(year: SchoolYear | null): void {
  try {
    if (year === null) {
      window.localStorage.removeItem(STUDENT_YEAR_STORAGE_KEY);
    } else {
      window.localStorage.setItem(STUDENT_YEAR_STORAGE_KEY, String(year));
    }
  } catch {
    // Ignora falhas de quota em modo privado
  }
}

export function loadAllMissionDrafts(): Record<string, MissionAttemptDraft> {
  try {
    const raw = window.localStorage.getItem(MISSION_DRAFTS_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed === 'object') {
      return parsed as Record<string, MissionAttemptDraft>;
    }
  } catch {
    // Ignora JSON inválido
  }
  return {};
}

export function loadMissionDraft(missionId: string): MissionAttemptDraft | null {
  const all = loadAllMissionDrafts();
  return all[missionId] ?? null;
}

export function saveMissionDraft(missionId: string, draft: MissionAttemptDraft): void {
  try {
    const all = loadAllMissionDrafts();
    all[missionId] = draft;
    window.localStorage.setItem(MISSION_DRAFTS_STORAGE_KEY, JSON.stringify(all));
  } catch {
    // Ignora falhas de quota
  }
}

export function clearMissionDraft(missionId: string): void {
  try {
    const all = loadAllMissionDrafts();
    delete all[missionId];
    window.localStorage.setItem(MISSION_DRAFTS_STORAGE_KEY, JSON.stringify(all));
  } catch {
    // Ignora falhas de quota
  }
}

export function clearAllMissionDrafts(): void {
  try {
    window.localStorage.removeItem(MISSION_DRAFTS_STORAGE_KEY);
  } catch {
    // Ignora
  }
}

export function createFreshRedoDraft(): MissionAttemptDraft {
  return {
    stage: 'exemplo',
    activityValidated: false,
    isRedoAttempt: true,
    challengeSelectedOption: null,
    challengeStatus: 'idle',
    activityState: {},
    updatedAt: Date.now(),
  };
}
