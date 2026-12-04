/**
 * Pure state machine for The Vowel Thief (start -> play -> end).
 * Tracks lives, score, streak, escalating levels, candle countdown, and hint reveals.
 */

import {
  BASE_WORD_POINTS,
  candleDurationForLevel,
  HINT_COST,
  STARTING_LIVES,
  STREAK_BONUS,
  TIME_BONUS_PER_SEC,
  WORDS_PER_LEVEL,
  WRONG_PENALTY_SEC,
} from './config.js';
import { createWordDeck, stealLettersForWord } from './words.js';

export const SCREEN_START = 'start';
export const SCREEN_PLAY = 'play';
export const SCREEN_END = 'end';

export function createGameState(rng, initialBest = 0) {
  let deck = [];
  let deckIndex = 0;

  const state = {
    screen: SCREEN_START,
    score: 0,
    bestScore: initialBest,
    lives: STARTING_LIVES,
    streak: 0,
    bestStreak: 0,
    wordsRescued: 0,
    level: 1,
    maxLevelReached: 1,
    current: null,
    typed: '',
    feedback: {
      kind: 'none',
      message: '',
      timer: 0,
    },
    history: [],
  };

  function nextDeckEntry() {
    if (deckIndex >= deck.length) {
      deck = createWordDeck(rng);
      deckIndex = 0;
    }
    const entry = deck[deckIndex];
    deckIndex += 1;
    return entry;
  }

  function dealNextWord() {
    const entry = nextDeckEntry();
    const timeMax = candleDurationForLevel(state.level);
    const stolen = stealLettersForWord(entry.word, state.level, rng);
    state.current = {
      word: entry.word,
      hint: entry.hint,
      stolen,
      revealed: new Set(),
      timeMax,
      timeLeft: timeMax,
    };
    state.typed = '';
  }

  function handleTimeout() {
    const missedWord = state.current ? state.current.word : '';
    state.lives = Math.max(0, state.lives - 1);
    state.streak = 0;
    state.history.push({ word: missedWord, rescued: false, points: 0 });
    if (state.lives === 0) {
      state.screen = SCREEN_END;
      state.feedback = {
        kind: 'timeout',
        message: `Candle burned out on ${missedWord}!`,
        timer: 2.0,
      };
      return { type: 'gameover', word: missedWord };
    }
    state.feedback = {
      kind: 'timeout',
      message: `Time out! Word was ${missedWord} (-1 life)`,
      timer: 1.6,
    };
    dealNextWord();
    return { type: 'timeout', word: missedWord };
  }

  function startNewGame() {
    deck = createWordDeck(rng);
    deckIndex = 0;
    state.screen = SCREEN_PLAY;
    state.score = 0;
    state.lives = STARTING_LIVES;
    state.streak = 0;
    state.bestStreak = 0;
    state.wordsRescued = 0;
    state.level = 1;
    state.maxLevelReached = 1;
    state.history = [];
    state.feedback = { kind: 'none', message: '', timer: 0 };
    dealNextWord();
    return { type: 'start' };
  }

  function setTyped(rawText) {
    if (state.screen !== SCREEN_PLAY || !state.current) return;
    const cleaned = String(rawText)
      .toUpperCase()
      .replace(/[^A-Z]/g, '')
      .slice(0, state.current.word.length);
    state.typed = cleaned;
  }

  function submitGuess() {
    if (state.screen !== SCREEN_PLAY || !state.current) return { type: 'noop' };
    const target = state.current.word;
    if (!state.typed) return { type: 'noop' };

    if (state.typed === target) {
      state.wordsRescued += 1;
      state.streak += 1;
      if (state.streak > state.bestStreak) state.bestStreak = state.streak;

      const timeBonus = Math.round(state.current.timeLeft * TIME_BONUS_PER_SEC);
      const streakBonus = state.streak * STREAK_BONUS;
      const points = BASE_WORD_POINTS + timeBonus + streakBonus;

      state.score += points;
      if (state.score > state.bestScore) state.bestScore = state.score;

      const nextLevel = 1 + Math.floor(state.wordsRescued / WORDS_PER_LEVEL);
      const leveledUp = nextLevel > state.level;
      state.level = nextLevel;
      if (state.level > state.maxLevelReached) state.maxLevelReached = state.level;

      state.history.push({ word: target, rescued: true, points });
      state.feedback = {
        kind: 'rescued',
        message: leveledUp
          ? `Level ${state.level}! Rescued ${target} (+${points} pts)`
          : `Rescued ${target}! +${points} pts`,
        timer: 1.5,
      };
      dealNextWord();
      return { type: 'rescued', leveledUp, points, word: target };
    }

    state.current.timeLeft = Math.max(0, state.current.timeLeft - WRONG_PENALTY_SEC);
    if (state.current.timeLeft <= 0) {
      return handleTimeout();
    }

    state.feedback = {
      kind: 'wrong',
      message: `Not quite! -${WRONG_PENALTY_SEC}s off the candle`,
      timer: 0.7,
    };
    return { type: 'wrong' };
  }

  function canUseHint() {
    if (state.screen !== SCREEN_PLAY || !state.current) return false;
    if (state.score < HINT_COST) return false;
    for (const idx of state.current.stolen) {
      if (!state.current.revealed.has(idx)) return true;
    }
    return false;
  }

  function useHint() {
    if (!canUseHint()) return { type: 'noop' };
    const { word, stolen, revealed } = state.current;
    const hidden = [...stolen].filter((idx) => !revealed.has(idx)).sort((a, b) => a - b);
    if (hidden.length === 0) return { type: 'noop' };

    const pick = hidden[0];
    revealed.add(pick);
    state.score = Math.max(0, state.score - HINT_COST);
    state.feedback = {
      kind: 'hint',
      message: `Hint revealed '${word[pick]}' (-${HINT_COST} pts)`,
      timer: 1.2,
    };
    return { type: 'hint', index: pick, letter: word[pick] };
  }

  function tick(dt) {
    if (state.feedback.timer > 0) {
      state.feedback.timer = Math.max(0, state.feedback.timer - dt);
      if (state.feedback.timer === 0) {
        state.feedback.kind = 'none';
        state.feedback.message = '';
      }
    }
    if (state.screen !== SCREEN_PLAY || !state.current) return { type: 'idle' };

    state.current.timeLeft = Math.max(0, state.current.timeLeft - dt);
    if (state.current.timeLeft <= 0) {
      return handleTimeout();
    }
    return { type: 'tick' };
  }

  return {
    state,
    startNewGame,
    setTyped,
    submitGuess,
    canUseHint,
    useHint,
    tick,
  };
}
