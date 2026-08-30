import { Difficulty, GameSettings } from '../types';

const STORAGE_KEYS = {
  HIGH_SCORE: 'snake_game_high_score',
  SETTINGS: 'snake_game_settings',
  MAX_LENGTH: 'snake_game_max_length',
  TOTAL_GAMES: 'snake_game_total_games',
};

const DEFAULT_SETTINGS: GameSettings = {
  difficulty: 'NORMAL',
  soundEnabled: true,
  wrapWalls: false,
};

export function getStoredHighScore(): number {
  if (typeof window === 'undefined') return 0;
  try {
    const val = localStorage.getItem(STORAGE_KEYS.HIGH_SCORE);
    return val ? parseInt(val, 10) || 0 : 0;
  } catch {
    return 0;
  }
}

export function saveHighScore(score: number): boolean {
  if (typeof window === 'undefined') return false;
  try {
    const currentHigh = getStoredHighScore();
    if (score > currentHigh) {
      localStorage.setItem(STORAGE_KEYS.HIGH_SCORE, score.toString());
      return true; // is new high score
    }
  } catch (e) {
    console.error('Failed to save high score', e);
  }
  return false;
}

export function getStoredSettings(): GameSettings {
  if (typeof window === 'undefined') return DEFAULT_SETTINGS;
  try {
    const val = localStorage.getItem(STORAGE_KEYS.SETTINGS);
    if (val) {
      const parsed = JSON.parse(val);
      return {
        ...DEFAULT_SETTINGS,
        ...parsed,
      };
    }
  } catch (e) {
    console.error('Failed to load settings', e);
  }
  return DEFAULT_SETTINGS;
}

export function saveSettings(settings: GameSettings): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings));
  } catch (e) {
    console.error('Failed to save settings', e);
  }
}

export function getStoredMaxLength(): number {
  if (typeof window === 'undefined') return 3;
  try {
    const val = localStorage.getItem(STORAGE_KEYS.MAX_LENGTH);
    return val ? parseInt(val, 10) || 3 : 3;
  } catch {
    return 3;
  }
}

export function saveMaxLength(length: number): void {
  if (typeof window === 'undefined') return;
  try {
    const currentMax = getStoredMaxLength();
    if (length > currentMax) {
      localStorage.setItem(STORAGE_KEYS.MAX_LENGTH, length.toString());
    }
  } catch (e) {
    console.error('Failed to save max length', e);
  }
}
