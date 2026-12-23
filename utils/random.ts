import type { RandomFn } from '@/types/wordGrid'

/** Deterministic PRNG (mulberry32). Useful for SSR-safe initial state and tests. */
export function createSeededRandom(seed: number): RandomFn {
  let state = seed >>> 0

  return () => {
    state = (state + 0x6d2b79f5) >>> 0

    let t = state

    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)

    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export function randomInt(max: number, random: RandomFn = Math.random): number {
  return Math.floor(random() * max)
}

export function pickRandom<T>(
  items: readonly T[],
  random: RandomFn = Math.random
): T {
  return items[randomInt(items.length, random)]
}
