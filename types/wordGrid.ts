import type { Difficult } from './puzzle'

export type RandomFn = () => number

export interface GridPoint {
  col: number
  row: number
}

/** [columnStep, rowStep] */
export type Direction = readonly [number, number]

export interface WordPlacement {
  /** Word as the user wrote it (with accents). */
  word: string
  /** Word as it appears on the board (upper case, no accents, keeps ñ). */
  normalized: string
  points: GridPoint[]
}

export interface GeneratedBoard {
  cols: number
  rows: number
  /** Indexed as letters[row][col]. */
  letters: string[][]
  placements: WordPlacement[]
  /** True when the board had to be enlarged to fit the words. */
  grew: boolean
}

export interface GenerateBoardOptions {
  words: string[]
  cols: number
  rows: number
  difficulty: Difficult
  /** Enlarge the board when words don't fit (custom words) instead of dropping words. */
  growable?: boolean
  random?: RandomFn
}

export interface PlacementMatch {
  index: number
  /** Selection points ordered from the first to the last letter of the word. */
  points: GridPoint[]
}

export type CustomWordsError =
  | { type: 'invalid-word'; word: string }
  | { type: 'too-few' }
  | { type: 'too-many'; count: number }

export type CustomWordsResult =
  | { words: string[]; error: null }
  | { words: null; error: CustomWordsError }

export interface BoardGeometry {
  /** Side of a cell in viewBox units. */
  cell: number
  width: number
  height: number
  margin: number
}

export interface Capsule {
  x: number
  y: number
  width: number
  height: number
  radius: number
  rotation: number
  originX: number
  originY: number
}

export interface HintRequest {
  point: GridPoint
  /** Changes on every request so asking twice for the same hint re-triggers it. */
  nonce: number
}

export interface FoundWord {
  points: GridPoint[]
  /** Index into the highlight palette. */
  colorIndex: number
}
