// Sunpetal Acres — a tiny seeded random source, written for this game.
// One small generator keeps every staged screenshot and every playthrough
// reproducible from a single seed number.

/** Mulberry32: a short, well-behaved seeded generator. */
export function makeRng(seed) {
  let a = seed >>> 0;
  return function next() {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Integer in [min, max] inclusive, from rng. */
export function intBetween(rng, min, max) {
  return min + Math.floor(rng() * (max - min + 1));
}

/** Pick one item from an array, from rng. */
export function pick(rng, items) {
  return items[Math.floor(rng() * items.length)];
}

/** A stable hash of a short string, so a word can seed a garden too. */
export function hashSeed(text) {
  let h = 2166136261;
  for (let i = 0; i < text.length; i += 1) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

// Shuffle an array in place with rng (Fisher-Yates).
export function shuffle(rng, items) {
  for (let i = items.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    const tmp = items[i];
    items[i] = items[j];
    items[j] = tmp;
  }
  return items;
}

/** Chance check: true with probability p (0..1). */
export function chance(rng, p) {
  return rng() < p;
}

/** A value that wobbles gently around a centre, for petals and fireflies. */
export function wobble(time, speed, size) {
  return Math.sin(time * speed) * size;
}
