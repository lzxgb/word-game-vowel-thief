/**
 * Application entry point: wires state, input, sound, DOM renderer, and animation loop.
 * Supports ?seed=N and ?shot=start|play|end for deterministic screenshot capture.
 */

import { BEST_SCORE_KEY } from './config.js';
import { createInputController } from './input.js';
import { createRenderer } from './render.js';
import { stageShotScene } from './shots.js';
import { createSoundEffects } from './sound.js';
import { createGameState, SCREEN_END, SCREEN_PLAY } from './state.js';
import { createRng } from './words.js';

const MAX_FRAME_DT = 0.2;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 0xffffffff);

function readBestScore() {
  try {
    return Number.parseInt(window.localStorage.getItem(BEST_SCORE_KEY) ?? '0', 10) || 0;
  } catch {
    return 0;
  }
}

function saveBestScore(score) {
  try {
    window.localStorage.setItem(BEST_SCORE_KEY, String(score));
  } catch {
    // Storage may be unavailable in restricted contexts.
  }
}

const rng = createRng(seed);
const game = createGameState(rng, readBestScore());
const renderer = createRenderer(document);
const sound = createSoundEffects();

function renderCurrent() {
  renderer.render(game.state, {
    canHint: game.canUseHint(),
    muted: sound.isMuted(),
  });
}

function handleStateEvent(event) {
  if (!event) return;
  if (event.type === 'rescued') {
    sound.playRescue(event.leveledUp);
    saveBestScore(game.state.bestScore);
    renderer.announce(
      `Rescued ${event.word}. Score ${game.state.score}. Level ${game.state.level}.`,
    );
  } else if (event.type === 'wrong') {
    sound.playWrong();
    renderer.announce('Wrong guess. Minus 3 seconds on the candle.');
  } else if (event.type === 'timeout') {
    sound.playTimeout();
    renderer.announce(`Time out on ${event.word}. ${game.state.lives} lives left.`);
  } else if (event.type === 'gameover') {
    sound.playTimeout();
    saveBestScore(game.state.bestScore);
    renderer.announce(`Game over. Final score ${game.state.score}.`);
  } else if (event.type === 'hint') {
    sound.playHint();
    renderer.announce(`Hint revealed ${event.letter}.`);
  }
}

if (shot) {
  stageShotScene(shot, game);
  let frames = 0;
  function paintShot() {
    renderCurrent();
    frames += 1;
    if (frames < 2) {
      requestAnimationFrame(paintShot);
    } else {
      window.__shotReady = true;
    }
  }
  requestAnimationFrame(paintShot);
} else {
  const input = createInputController({
    startButton: renderer.elements.startButton,
    playAgainButton: renderer.elements.playAgainButton,
    hintButton: renderer.elements.hintButton,
    muteButton: renderer.elements.muteButton,
    wordInput: renderer.elements.wordInput,
    playCard: renderer.elements.playCard,
    getScreen: () => game.state.screen,
    onStartGame() {
      game.startNewGame();
      renderer.announce(`Game started. Category hint: ${game.state.current.hint}.`);
      renderCurrent();
    },
    onTypeValue(value) {
      game.setTyped(value);
      renderCurrent();
    },
    onSubmitGuess() {
      const event = game.submitGuess();
      handleStateEvent(event);
      renderCurrent();
      if (game.state.screen === SCREEN_PLAY) {
        input.focusWordInput();
      }
    },
    onUseHint() {
      const event = game.useHint();
      handleStateEvent(event);
      renderCurrent();
    },
    onToggleMute() {
      sound.toggleMute();
      renderCurrent();
    },
  });

  let lastTime = performance.now();

  function frame(now) {
    requestAnimationFrame(frame);
    const dt = Math.min((now - lastTime) / 1000, MAX_FRAME_DT);
    lastTime = now;
    if (game.state.screen === SCREEN_PLAY || game.state.screen === SCREEN_END) {
      const event = game.tick(dt);
      if (event.type !== 'tick' && event.type !== 'idle') {
        handleStateEvent(event);
      }
    }
    renderCurrent();
  }

  renderCurrent();
  requestAnimationFrame(frame);
}
