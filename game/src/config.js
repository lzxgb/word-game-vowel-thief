/**
 * Tuning constants and progression formulas for The Vowel Thief.
 */

export const STARTING_LIVES = 3;
export const WORDS_PER_LEVEL = 5;

export const BASE_TIME_SEC = 12.0;
export const TIME_DECAY_PER_LEVEL = 0.7;
export const MIN_TIME_SEC = 5.0;
export const WRONG_PENALTY_SEC = 3.0;

export const BASE_WORD_POINTS = 100;
export const TIME_BONUS_PER_SEC = 10;
export const STREAK_BONUS = 5;
export const HINT_COST = 30;

export const BEST_SCORE_KEY = 'vowel-thief-best-score-v1';

export const VOWELS = new Set(['A', 'E', 'I', 'O', 'U']);

/**
 * Returns the candle burn duration in seconds for a given level.
 * Level 1 starts at 12s, shrinking by 0.7s per level down to a 5s floor.
 */
export function candleDurationForLevel(level) {
  return Math.max(MIN_TIME_SEC, Number((BASE_TIME_SEC - (level - 1) * TIME_DECAY_PER_LEVEL).toFixed(2)));
}

/**
 * Returns the theft mode key for the given level.
 */
export function theftModeForLevel(level) {
  if (level <= 2) return 'vowels';
  if (level <= 4) return 'vowels_plus_one';
  return 'bookends_only';
}

/**
 * Returns a short human-readable description of what the thief steals at this level.
 */
export function theftDescriptionForLevel(level) {
  const mode = theftModeForLevel(level);
  if (mode === 'vowels') return 'Vowels stolen';
  if (mode === 'vowels_plus_one') return 'Vowels + 1 consonant stolen';
  return 'Only first & last letters remain';
}
