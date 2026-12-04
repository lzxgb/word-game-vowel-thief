/**
 * Keyboard and pointer input bindings for Start, Play, and End screens.
 */

import { SCREEN_END, SCREEN_PLAY, SCREEN_START } from './state.js';

export function createInputController({
  startButton,
  playAgainButton,
  hintButton,
  muteButton,
  wordInput,
  playCard,
  getScreen,
  onStartGame,
  onTypeValue,
  onSubmitGuess,
  onUseHint,
  onToggleMute,
}) {
  function focusWordInput() {
    if (getScreen() === SCREEN_PLAY && wordInput) {
      wordInput.focus({ preventScroll: true });
    }
  }

  startButton.addEventListener('click', () => {
    onStartGame();
    focusWordInput();
  });

  playAgainButton.addEventListener('click', () => {
    onStartGame();
    focusWordInput();
  });

  hintButton.addEventListener('click', () => {
    onUseHint();
    focusWordInput();
  });

  muteButton.addEventListener('click', () => {
    onToggleMute();
    focusWordInput();
  });

  playCard.addEventListener('click', (event) => {
    if (event.target instanceof HTMLElement && event.target.closest('button')) return;
    focusWordInput();
  });

  wordInput.addEventListener('input', () => {
    onTypeValue(wordInput.value);
  });

  wordInput.addEventListener('keydown', (event) => {
    if (event.key === 'Enter') {
      event.preventDefault();
      onSubmitGuess();
    } else if (event.key === 'Tab' || (event.altKey && event.key.toLowerCase() === 'h')) {
      event.preventDefault();
      onUseHint();
    }
  });

  window.addEventListener('keydown', (event) => {
    const screen = getScreen();
    if (screen === SCREEN_START || screen === SCREEN_END) {
      if (event.key === 'Enter') {
        event.preventDefault();
        onStartGame();
        focusWordInput();
      }
      return;
    }

    if (screen !== SCREEN_PLAY) return;

    if (event.key === 'Tab' || (event.altKey && event.key.toLowerCase() === 'h')) {
      event.preventDefault();
      onUseHint();
      focusWordInput();
      return;
    }

    if (document.activeElement !== wordInput) {
      if (event.key.toLowerCase() === 'h' && !event.ctrlKey && !event.metaKey) {
        event.preventDefault();
        onUseHint();
        focusWordInput();
        return;
      }
      if (/^[a-zA-Z]$/.test(event.key) && !event.ctrlKey && !event.metaKey && !event.altKey) {
        focusWordInput();
      }
    }
  });

  return { focusWordInput };
}
