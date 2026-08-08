/**
 * Small deterministic pseudo-random generator (mulberry32).
 *
 * Used instead of Math.random() for procedural scene layouts so the results are
 * stable across re-renders — React treats Math.random() during render as impure
 * and unstable output would make particle fields jump around.
 */
export function createRng(seed: number): () => number {
  let state = seed >>> 0;

  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Fills a Float32Array with deterministic points spread inside a box.
 */
export function scatterPoints(
  count: number,
  spread: [number, number, number],
  seed: number,
): Float32Array {
  const rng = createRng(seed);
  const arr = new Float32Array(count * 3);

  for (let i = 0; i < count; i++) {
    arr[i * 3] = (rng() - 0.5) * spread[0];
    arr[i * 3 + 1] = (rng() - 0.5) * spread[1];
    arr[i * 3 + 2] = (rng() - 0.5) * spread[2];
  }

  return arr;
}
