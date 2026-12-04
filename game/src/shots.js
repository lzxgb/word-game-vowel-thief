/**
 * Stages deterministic screenshot scenes (?shot=start|play|end&seed=N)
 * by driving the real game state machine through genuine word rounds.
 */

export function stageShotScene(name, game) {
  if (name !== 'play' && name !== 'end') {
    return;
  }

  game.startNewGame();

  // Rescue 6 words cleanly (reaching Level 2) to build score and streak.
  for (let i = 0; i < 6; i += 1) {
    game.tick(2.4);
    game.setTyped(game.state.current.word);
    game.submitGuess();
  }

  // Miss one word by timeout so the HUD visibly demonstrates lives (2 of 3 hearts).
  game.tick(game.state.current.timeMax + 0.1);

  // Rescue 4 more words to reach Level 3 (vowels + 1 consonant stolen).
  for (let i = 0; i < 4; i += 1) {
    game.tick(2.1);
    game.setTyped(game.state.current.word);
    game.submitGuess();
  }

  if (name === 'play') {
    // Burn a bit of the candle, reveal 1 hint letter, and type a partial matching prefix.
    game.tick(2.6);
    game.useHint();
    const word = game.state.current.word;
    const prefixLength = Math.max(3, Math.min(word.length - 1, Math.ceil(word.length * 0.65)));
    game.setTyped(word.slice(0, prefixLength));
    return;
  }

  // For 'end', exhaust the remaining 2 lives via candle timeouts.
  while (game.state.lives > 0) {
    game.tick(game.state.current.timeMax + 0.1);
  }
}
