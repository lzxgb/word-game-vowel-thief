/**
 * DOM renderer for Start, Play, and End screens of The Vowel Thief.
 * Updates letter tiles, live typed feedback, candle fuse bar, lives, and flashes.
 */

import { HINT_COST, STARTING_LIVES, theftDescriptionForLevel } from './config.js';
import { SCREEN_END, SCREEN_PLAY, SCREEN_START } from './state.js';

function createHeartSvg(alive) {
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('class', alive ? 'heart-svg' : 'heart-svg lost');
  svg.setAttribute('aria-hidden', 'true');
  const path = document.createElementNS(ns, 'path');
  path.setAttribute(
    'd',
    'M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z',
  );
  path.setAttribute('fill', alive ? '#ff5c6c' : '#534970');
  svg.appendChild(path);
  return svg;
}

export function createRenderer(doc) {
  const el = {
    liveStatus: doc.getElementById('live-status'),
    screenStart: doc.getElementById('screen-start'),
    screenPlay: doc.getElementById('screen-play'),
    screenEnd: doc.getElementById('screen-end'),
    startButton: doc.getElementById('btn-start'),
    playAgainButton: doc.getElementById('btn-play-again'),
    hintButton: doc.getElementById('btn-hint'),
    muteButton: doc.getElementById('btn-mute'),
    playCard: doc.getElementById('play-card'),
    hudScore: doc.getElementById('hud-score'),
    hudStreak: doc.getElementById('hud-streak'),
    hudLevel: doc.getElementById('hud-level'),
    hudLives: doc.getElementById('hud-lives'),
    wordHint: doc.getElementById('word-hint'),
    wordProgress: doc.getElementById('word-progress'),
    letterTiles: doc.getElementById('letter-tiles'),
    typedSlots: doc.getElementById('typed-slots'),
    wordInput: doc.getElementById('word-input'),
    candleTime: doc.getElementById('candle-time'),
    candleWax: doc.getElementById('candle-wax'),
    feedbackLine: doc.getElementById('feedback-line'),
    endSubtitle: doc.getElementById('end-subtitle'),
    endScore: doc.getElementById('end-score'),
    endRescued: doc.getElementById('end-rescued'),
    endStreak: doc.getElementById('end-streak'),
    endLevel: doc.getElementById('end-level'),
    endHistory: doc.getElementById('end-history'),
  };

  let lastBoardSignature = '';
  let lastLivesSignature = '';
  let lastEndSignature = '';

  function renderLives(lives) {
    const sig = `${lives}`;
    if (sig === lastLivesSignature) return;
    lastLivesSignature = sig;
    el.hudLives.textContent = '';
    for (let i = 0; i < STARTING_LIVES; i += 1) {
      el.hudLives.appendChild(createHeartSvg(i < lives));
    }
  }

  function renderBoard(state) {
    const cur = state.current;
    if (!cur) return;

    const revealedKey = [...cur.revealed].sort((a, b) => a - b).join(',');
    const sig = `${cur.word}|${revealedKey}|${state.typed}`;
    if (sig === lastBoardSignature) return;
    lastBoardSignature = sig;

    el.letterTiles.textContent = '';
    el.typedSlots.textContent = '';

    for (let i = 0; i < cur.word.length; i += 1) {
      const ch = cur.word[i];
      const isStolen = cur.stolen.has(i);
      const isRevealed = cur.revealed.has(i);

      const tile = doc.createElement('div');
      if (!isStolen) {
        tile.className = 'tile';
        tile.textContent = ch;
      } else if (isRevealed) {
        tile.className = 'tile revealed';
        tile.textContent = ch;
      } else {
        tile.className = 'tile stolen';
        tile.textContent = '_';
      }
      el.letterTiles.appendChild(tile);

      const typedChar = state.typed[i] ?? '';
      const slot = doc.createElement('div');
      if (typedChar) {
        slot.className = typedChar === ch ? 'typed-slot match' : 'typed-slot mismatch';
        slot.textContent = typedChar;
      } else if (i === state.typed.length) {
        slot.className = 'typed-slot cursor';
        slot.textContent = '';
      } else {
        slot.className = 'typed-slot';
        slot.textContent = '';
      }
      el.typedSlots.appendChild(slot);
    }
  }

  function renderEndHistory(state) {
    const sig = `${state.wordsRescued}|${state.score}|${state.history.length}`;
    if (sig === lastEndSignature) return;
    lastEndSignature = sig;

    el.endScore.textContent = String(state.score);
    el.endRescued.textContent = String(state.wordsRescued);
    el.endStreak.textContent = String(state.bestStreak);
    el.endLevel.textContent = String(state.maxLevelReached);
    el.endSubtitle.textContent =
      state.score > 0 && state.score >= state.bestScore
        ? `New personal best! You rescued ${state.wordsRescued} word${state.wordsRescued === 1 ? '' : 's'}.`
        : `Best score: ${state.bestScore} pts — ready for another round?`;

    el.endHistory.textContent = '';
    const recent = state.history.slice(-12);
    for (const item of recent) {
      const chip = doc.createElement('span');
      chip.className = item.rescued ? 'word-chip ok' : 'word-chip miss';
      chip.textContent = item.rescued ? `${item.word} +${item.points}` : `${item.word} ✕`;
      el.endHistory.appendChild(chip);
    }
  }

  function render(state, { canHint, muted }) {
    el.screenStart.classList.toggle('active', state.screen === SCREEN_START);
    el.screenPlay.classList.toggle('active', state.screen === SCREEN_PLAY);
    el.screenEnd.classList.toggle('active', state.screen === SCREEN_END);
    el.muteButton.textContent = muted ? 'Sound Off' : 'Sound On';

    if (state.screen === SCREEN_PLAY && state.current) {
      const cur = state.current;
      el.hudScore.textContent = String(state.score);
      el.hudStreak.textContent = String(state.streak);
      el.hudLevel.textContent = `Level ${state.level} · ${theftDescriptionForLevel(state.level)}`;
      renderLives(state.lives);

      el.wordHint.textContent = `Hint: ${cur.hint}`;
      el.wordProgress.textContent = `Word ${state.wordsRescued + 1} · Base 100 + 10/s`;

      renderBoard(state);

      if (el.wordInput.value !== state.typed) {
        el.wordInput.value = state.typed;
      }
      el.wordInput.maxLength = cur.word.length;
      el.hintButton.disabled = !canHint;
      el.hintButton.textContent = `Hint (H / Tab) −${HINT_COST}`;

      const pct = Math.max(0, Math.min(100, (cur.timeLeft / cur.timeMax) * 100));
      const urgent = cur.timeLeft <= 3.5;
      el.candleWax.style.width = `${pct.toFixed(2)}%`;
      el.candleWax.classList.toggle('urgent', urgent);
      el.candleTime.textContent = `${cur.timeLeft.toFixed(1)}s`;
      el.candleTime.classList.toggle('urgent', urgent);

      el.playCard.classList.toggle('flash-wrong', state.feedback.kind === 'wrong');
      el.playCard.classList.toggle('flash-rescued', state.feedback.kind === 'rescued');
      el.feedbackLine.className = `feedback-line ${state.feedback.kind}`;
      el.feedbackLine.textContent =
        state.feedback.message || 'Type the missing letters back and press Enter.';
    } else if (state.screen === SCREEN_END) {
      renderEndHistory(state);
    }
  }

  function announce(message) {
    el.liveStatus.textContent = message;
  }

  return { elements: el, render, announce };
}
