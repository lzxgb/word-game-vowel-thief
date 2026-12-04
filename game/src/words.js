/**
 * Hand-curated vocabulary (~250 common 4-8 letter English words with one-word category hints)
 * and escalating letter-theft pattern helpers for The Vowel Thief.
 */

import { theftModeForLevel, VOWELS } from './config.js';

/** @type {ReadonlyArray<readonly [string, string]>} */
export const WORD_BANK = [
  // Fruit & Food (36)
  ['BANANA', 'fruit'],
  ['ORANGE', 'fruit'],
  ['CHERRY', 'fruit'],
  ['MANGO', 'fruit'],
  ['PEACH', 'fruit'],
  ['GRAPE', 'fruit'],
  ['LEMON', 'fruit'],
  ['MELON', 'fruit'],
  ['PAPAYA', 'fruit'],
  ['PLUM', 'fruit'],
  ['PEAR', 'fruit'],
  ['KIWI', 'fruit'],
  ['APRICOT', 'fruit'],
  ['COCONUT', 'fruit'],
  ['RAISIN', 'fruit'],
  ['BERRY', 'fruit'],
  ['BREAD', 'bakery'],
  ['MUFFIN', 'bakery'],
  ['BAGEL', 'bakery'],
  ['DONUT', 'bakery'],
  ['COOKIE', 'dessert'],
  ['WAFFLE', 'breakfast'],
  ['PANCAKE', 'breakfast'],
  ['CEREAL', 'breakfast'],
  ['CHEESE', 'dairy'],
  ['BUTTER', 'dairy'],
  ['YOGURT', 'dairy'],
  ['NOODLE', 'pasta'],
  ['PRETZEL', 'snack'],
  ['POPCORN', 'snack'],
  ['PEANUT', 'nut'],
  ['WALNUT', 'nut'],
  ['CARROT', 'veggie'],
  ['POTATO', 'veggie'],
  ['TOMATO', 'veggie'],
  ['PEPPER', 'spice'],

  // Animals (36)
  ['TIGER', 'animal'],
  ['ZEBRA', 'animal'],
  ['MONKEY', 'animal'],
  ['RABBIT', 'animal'],
  ['TURTLE', 'animal'],
  ['PANDA', 'animal'],
  ['KOALA', 'animal'],
  ['CAMEL', 'animal'],
  ['DONKEY', 'animal'],
  ['FERRET', 'animal'],
  ['BADGER', 'animal'],
  ['BEAVER', 'animal'],
  ['OTTER', 'animal'],
  ['WALRUS', 'animal'],
  ['WHALE', 'ocean'],
  ['SHARK', 'ocean'],
  ['DOLPHIN', 'ocean'],
  ['OCTOPUS', 'ocean'],
  ['LOBSTER', 'ocean'],
  ['SALMON', 'ocean'],
  ['FALCON', 'bird'],
  ['PARROT', 'bird'],
  ['PIGEON', 'bird'],
  ['ROBIN', 'bird'],
  ['PENGUIN', 'bird'],
  ['PELICAN', 'bird'],
  ['SPARROW', 'bird'],
  ['LIZARD', 'reptile'],
  ['IGUANA', 'reptile'],
  ['PYTHON', 'reptile'],
  ['BEETLE', 'insect'],
  ['SPIDER', 'arachnid'],
  ['HORNET', 'insect'],
  ['FIREFLY', 'insect'],
  ['CRICKET', 'insect'],
  ['GIRAFFE', 'animal'],

  // Nature & Weather (32)
  ['FOREST', 'nature'],
  ['RIVER', 'nature'],
  ['VALLEY', 'nature'],
  ['CANYON', 'nature'],
  ['DESERT', 'nature'],
  ['ISLAND', 'nature'],
  ['GLACIER', 'nature'],
  ['MEADOW', 'nature'],
  ['JUNGLE', 'nature'],
  ['VOLCANO', 'nature'],
  ['SUMMIT', 'mountain'],
  ['PEBBLE', 'rock'],
  ['BOULDER', 'rock'],
  ['CRYSTAL', 'mineral'],
  ['THUNDER', 'weather'],
  ['BREEZE', 'weather'],
  ['SHOWER', 'weather'],
  ['RAINBOW', 'weather'],
  ['BLIZZARD', 'weather'],
  ['MONSOON', 'weather'],
  ['PUDDLE', 'weather'],
  ['FROST', 'weather'],
  ['CLOUD', 'weather'],
  ['STORM', 'weather'],
  ['SUNSET', 'sky'],
  ['HORIZON', 'sky'],
  ['FLOWER', 'garden'],
  ['DAISY', 'flower'],
  ['TULIP', 'flower'],
  ['CACTUS', 'plant'],
  ['BAMBOO', 'plant'],
  ['WILLOW', 'tree'],

  // Space & Science (24)
  ['PLANET', 'space'],
  ['GALAXY', 'space'],
  ['COMET', 'space'],
  ['METEOR', 'space'],
  ['ROCKET', 'space'],
  ['NEBULA', 'space'],
  ['SATURN', 'space'],
  ['CRATER', 'space'],
  ['ORBIT', 'space'],
  ['LUNAR', 'space'],
  ['SOLAR', 'space'],
  ['QUARTZ', 'mineral'],
  ['MAGNET', 'physics'],
  ['PRISM', 'optics'],
  ['PROTON', 'atom'],
  ['FOSSIL', 'science'],
  ['CARBON', 'element'],
  ['SILVER', 'metal'],
  ['COPPER', 'metal'],
  ['COBALT', 'metal'],
  ['NICKEL', 'metal'],
  ['LASER', 'light'],
  ['RADAR', 'signal'],
  ['BEAKER', 'lab'],

  // Home & Kitchen (32)
  ['KITCHEN', 'home'],
  ['WINDOW', 'home'],
  ['PILLOW', 'bedroom'],
  ['BLANKET', 'bedroom'],
  ['CURTAIN', 'home'],
  ['CARPET', 'home'],
  ['MIRROR', 'home'],
  ['CLOSET', 'home'],
  ['GARAGE', 'home'],
  ['GARDEN', 'home'],
  ['PORCH', 'home'],
  ['CHIMNEY', 'home'],
  ['LANTERN', 'light'],
  ['CANDLE', 'light'],
  ['TORCH', 'light'],
  ['KETTLE', 'kitchen'],
  ['TEAPOT', 'kitchen'],
  ['SKILLET', 'kitchen'],
  ['SPATULA', 'kitchen'],
  ['BLENDER', 'kitchen'],
  ['TOASTER', 'kitchen'],
  ['NAPKIN', 'dining'],
  ['SAUCER', 'dining'],
  ['GOBLET', 'dining'],
  ['PLATE', 'dining'],
  ['SPOON', 'cutlery'],
  ['FORK', 'cutlery'],
  ['BUCKET', 'utility'],
  ['LADDER', 'tool'],
  ['HAMMER', 'tool'],
  ['WRENCH', 'tool'],
  ['SHOVEL', 'tool'],

  // Music, Art & Craft (24)
  ['GUITAR', 'music'],
  ['VIOLIN', 'music'],
  ['TRUMPET', 'music'],
  ['CYMBAL', 'music'],
  ['BANJO', 'music'],
  ['PIANO', 'music'],
  ['FLUTE', 'music'],
  ['CHORD', 'music'],
  ['MELODY', 'music'],
  ['HARMONY', 'music'],
  ['CHORUS', 'music'],
  ['CANVAS', 'art'],
  ['BRUSH', 'art'],
  ['SKETCH', 'art'],
  ['STATUE', 'art'],
  ['MURAL', 'art'],
  ['PASTEL', 'art'],
  ['NEEDLE', 'craft'],
  ['THREAD', 'craft'],
  ['RIBBON', 'craft'],
  ['BUTTON', 'sewing'],
  ['FABRIC', 'textile'],
  ['VELVET', 'fabric'],
  ['COTTON', 'fabric'],

  // Travel, City & Adventure (32)
  ['HARBOR', 'coast'],
  ['ANCHOR', 'ship'],
  ['PIRATE', 'ship'],
  ['VOYAGE', 'travel'],
  ['TICKET', 'travel'],
  ['PASSPORT', 'travel'],
  ['LUGGAGE', 'travel'],
  ['SUBWAY', 'transit'],
  ['TRAIN', 'transit'],
  ['BRIDGE', 'city'],
  ['TOWER', 'city'],
  ['CASTLE', 'building'],
  ['PALACE', 'building'],
  ['MUSEUM', 'city'],
  ['MARKET', 'city'],
  ['BAKERY', 'shop'],
  ['LIBRARY', 'building'],
  ['STATION', 'transit'],
  ['STREET', 'city'],
  ['AVENUE', 'city'],
  ['TUNNEL', 'road'],
  ['HIGHWAY', 'road'],
  ['COMPASS', 'hiking'],
  ['CAMPFIRE', 'camping'],
  ['CABIN', 'camping'],
  ['TRAIL', 'hiking'],
  ['BALLOON', 'flight'],
  ['GLIDER', 'flight'],
  ['RUNWAY', 'airport'],
  ['BEACON', 'signal'],
  ['TREASURE', 'quest'],
  ['RIDDLE', 'puzzle'],

  // Clothes, School, Sport & Time (36)
  ['JACKET', 'clothes'],
  ['SWEATER', 'clothes'],
  ['MITTEN', 'clothes'],
  ['SANDAL', 'footwear'],
  ['SNEAKER', 'footwear'],
  ['HELMET', 'gear'],
  ['POCKET', 'clothes'],
  ['COLLAR', 'clothes'],
  ['SCARF', 'clothes'],
  ['GLOVE', 'clothes'],
  ['PENCIL', 'school'],
  ['CRAYON', 'school'],
  ['MARKER', 'school'],
  ['RULER', 'school'],
  ['FOLDER', 'school'],
  ['NOTEBOOK', 'school'],
  ['BINDER', 'school'],
  ['LOCKER', 'school'],
  ['RECESS', 'school'],
  ['SOCCER', 'sport'],
  ['TENNIS', 'sport'],
  ['HOCKEY', 'sport'],
  ['BOXING', 'sport'],
  ['ROWING', 'sport'],
  ['TROPHY', 'award'],
  ['MEDAL', 'award'],
  ['WHISTLE', 'sport'],
  ['SPRINT', 'sport'],
  ['SECOND', 'time'],
  ['MINUTE', 'time'],
  ['MORNING', 'time'],
  ['EVENING', 'time'],
  ['AUTUMN', 'season'],
  ['WINTER', 'season'],
  ['SUMMER', 'season'],
  ['SPRING', 'season'],
];

/**
 * Mulberry32 deterministic pseudo-random generator for reproducible games and shots.
 */
export function createRng(seed) {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Returns a shuffled copy of the word bank using Fisher-Yates.
 */
export function createWordDeck(rng) {
  const deck = WORD_BANK.map(([word, hint]) => ({ word, hint }));
  for (let i = deck.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    const tmp = deck[i];
    deck[i] = deck[j];
    deck[j] = tmp;
  }
  return deck;
}

/**
 * Selects which character indices of `word` are stolen at `level`.
 * - Level 1-2: vowels only (always keeps index 0 visible)
 * - Level 3-4: vowels + 1 consonant (always keeps index 0 and >=1 other letter visible)
 * - Level 5+: everything except first and last letter
 */
export function stealLettersForWord(word, level, rng) {
  const len = word.length;
  const stolen = new Set();
  const mode = theftModeForLevel(level);

  if (mode === 'bookends_only') {
    for (let i = 1; i < len - 1; i += 1) {
      stolen.add(i);
    }
    return stolen;
  }

  // L1-L4: keep index 0 visible so words stay solvable with the category hint.
  const consonantsAfterFirst = [];
  for (let i = 1; i < len; i += 1) {
    if (VOWELS.has(word[i])) {
      stolen.add(i);
    } else {
      consonantsAfterFirst.push(i);
    }
  }

  // Guarantee at least one stolen letter even on an unusual word.
  if (stolen.size === 0 && len > 2) {
    stolen.add(1);
  }

  // L3-L4: steal 1 additional consonant while leaving at least 2 total letters visible.
  if (mode === 'vowels_plus_one' && consonantsAfterFirst.length >= 2) {
    // Prefer hiding an interior consonant before the final letter when available.
    const interior = consonantsAfterFirst.filter((idx) => idx < len - 1);
    const pool = interior.length > 0 ? interior : consonantsAfterFirst;
    const pick = pool[Math.floor(rng() * pool.length)];
    stolen.add(pick);
  }

  return stolen;
}
