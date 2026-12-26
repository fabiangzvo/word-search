import type { Difficult } from '@/types/puzzle'
import type {
  CustomWordsResult,
  Direction,
  GeneratedBoard,
  GenerateBoardOptions,
  GridPoint,
  PlacementMatch,
  RandomFn,
  WordPlacement,
} from '@/types/wordGrid'

import { pickRandom, randomInt } from './random'

export const BOARD_LIMITS = {
  MIN_SIZE: 5,
  MAX_SIZE: 20,
  MIN_WORDS: 3,
  MAX_WORDS: 8,
  MIN_WORD_LENGTH: 3,
  MAX_WORD_LENGTH: 12,
} as const

const FILLER_LETTERS = 'AEIOURSLNTCMPDB'
const PLACEMENT_ATTEMPTS_PER_WORD = 300
const ATTEMPTS_BEFORE_ADJUSTING = 40
const MAX_BOARD_ATTEMPTS = 2000
const WORDS_PER_CELL_RATIO = 16
const CUSTOM_WORD_PATTERN = /^[a-záéíóúüñ]{3,12}$/

const ORTHOGONAL: Direction[] = [
  [1, 0],
  [0, 1],
]
const DIAGONAL: Direction[] = [
  [1, 1],
  [1, -1],
]
const REVERSED: Direction[] = [
  [-1, 0],
  [0, -1],
  [-1, -1],
  [-1, 1],
]

const DIRECTIONS_BY_DIFFICULTY: Record<Difficult, Direction[]> = {
  easy: ORTHOGONAL,
  medium: [...ORTHOGONAL, ...DIAGONAL],
  hard: [...ORTHOGONAL, ...DIAGONAL, ...REVERSED],
}

export function getDirections(difficulty: Difficult): Direction[] {
  return DIRECTIONS_BY_DIFFICULTY[difficulty]
}

/** Upper-cases and strips accents, keeping the ñ (combining tilde U+0303). */
export function normalizeWord(word: string): string {
  return word
    .toUpperCase()
    .normalize('NFD')
    .replace(/[\u0300-\u0302\u0304-\u036f]/g, '')
    .normalize('NFC')
}

export function isSamePoint(a: GridPoint, b: GridPoint): boolean {
  return a.col === b.col && a.row === b.row
}

export function isInsideBoard(
  point: GridPoint,
  cols: number,
  rows: number
): boolean {
  return (
    point.col >= 0 && point.row >= 0 && point.col < cols && point.row < rows
  )
}

/** Returns the integer if it is a valid board side, otherwise null. */
export function parseBoardSize(value: string): number | null {
  if (value.trim() === '') return null

  const size = Number(value)

  return Number.isInteger(size) &&
    size >= BOARD_LIMITS.MIN_SIZE &&
    size <= BOARD_LIMITS.MAX_SIZE
    ? size
    : null
}

/** Splits a comma/semicolon/newline separated list and validates it. */
export function validateCustomWords(input: string): CustomWordsResult {
  const seen = new Set<string>()
  const words: string[] = []

  input
    .toLowerCase()
    .normalize('NFC')
    .split(/[,;\n]+/)
    .map((word) => word.trim())
    .filter(Boolean)
    .forEach((word) => {
      const key = normalizeWord(word)

      if (seen.has(key)) return

      seen.add(key)
      words.push(word)
    })

  const invalid = words.find((word) => !CUSTOM_WORD_PATTERN.test(word))

  if (invalid)
    return { words: null, error: { type: 'invalid-word', word: invalid } }
  if (words.length < BOARD_LIMITS.MIN_WORDS)
    return { words: null, error: { type: 'too-few' } }
  if (words.length > BOARD_LIMITS.MAX_WORDS)
    return { words: null, error: { type: 'too-many', count: words.length } }

  return { words, error: null }
}

/** Picks the words of a predefined theme that fit and suit the board size. */
export function selectThemeWords(
  words: string[],
  cols: number,
  rows: number
): string[] {
  const longestSide = Math.max(cols, rows)
  const target = Math.min(
    BOARD_LIMITS.MAX_WORDS,
    Math.max(
      BOARD_LIMITS.MIN_WORDS,
      Math.round((cols * rows) / WORDS_PER_CELL_RATIO)
    )
  )

  return words
    .filter((word) => normalizeWord(word).length <= longestSide)
    .slice(0, target)
}

function tryPlaceWord(
  cells: string[][],
  normalized: string,
  cols: number,
  rows: number,
  directions: Direction[],
  random: RandomFn
): GridPoint[] | null {
  const last = normalized.length - 1

  for (let attempt = 0; attempt < PLACEMENT_ATTEMPTS_PER_WORD; attempt++) {
    const [stepCol, stepRow] = pickRandom(directions, random)
    const startCol = randomInt(cols, random)
    const startRow = randomInt(rows, random)
    const endCol = startCol + stepCol * last
    const endRow = startRow + stepRow * last

    if (!isInsideBoard({ col: endCol, row: endRow }, cols, rows)) continue

    const points = Array.from({ length: normalized.length }, (_, i) => ({
      col: startCol + stepCol * i,
      row: startRow + stepRow * i,
    }))

    const fits = points.every(({ col, row }, i) => {
      const current = cells[row][col]

      return current === '' || current === normalized[i]
    })

    if (!fits) continue

    points.forEach(({ col, row }, i) => {
      cells[row][col] = normalized[i]
    })

    return points
  }

  return null
}

function placeWords(
  words: string[],
  cols: number,
  rows: number,
  directions: Direction[],
  random: RandomFn
): { cells: string[][]; placements: WordPlacement[] } | null {
  const cells = Array.from({ length: rows }, () => Array<string>(cols).fill(''))
  const placements: WordPlacement[] = new Array(words.length)

  const byLength = words
    .map((word, index) => ({ word, index, normalized: normalizeWord(word) }))
    .sort((a, b) => b.normalized.length - a.normalized.length)

  for (const { word, index, normalized } of byLength) {
    const points = tryPlaceWord(
      cells,
      normalized,
      cols,
      rows,
      directions,
      random
    )

    if (!points) return null

    placements[index] = { word, normalized, points }
  }

  return { cells, placements }
}

/**
 * Generates a (possibly rectangular) word search board.
 * - `growable`: when words don't fit the board grows (custom words).
 * - otherwise the last words are dropped until the rest fit (themed words).
 */
export function generateBoard(options: GenerateBoardOptions): GeneratedBoard {
  const { difficulty, growable = false, random = Math.random } = options
  const directions = getDirections(difficulty)

  let { cols, rows } = options
  let words = [...options.words]
  let grew = false

  if (words.length === 0) throw new Error('At least one word is required')

  const grow = (): void => {
    const nextCols = Math.min(BOARD_LIMITS.MAX_SIZE, cols + 1)
    const nextRows = Math.min(BOARD_LIMITS.MAX_SIZE, rows + 1)

    if (nextCols === cols && nextRows === rows) return

    cols = nextCols
    rows = nextRows
    grew = true
  }

  const longestWord = (): number =>
    Math.max(...words.map((word) => normalizeWord(word).length))

  if (growable) {
    while (
      longestWord() > Math.max(cols, rows) &&
      (cols < BOARD_LIMITS.MAX_SIZE || rows < BOARD_LIMITS.MAX_SIZE)
    )
      grow()
  }

  for (let attempt = 1; attempt <= MAX_BOARD_ATTEMPTS; attempt++) {
    const placed = placeWords(words, cols, rows, directions, random)

    if (placed) {
      const letters = placed.cells.map((row) =>
        row.map(
          (letter) =>
            letter || FILLER_LETTERS[randomInt(FILLER_LETTERS.length, random)]
        )
      )

      return { cols, rows, letters, placements: placed.placements, grew }
    }

    if (attempt % ATTEMPTS_BEFORE_ADJUSTING === 0) {
      if (growable) grow()
      else if (words.length > 1) words = words.slice(0, -1)
    }
  }

  throw new Error('Unable to generate a board with the given words')
}

/** Straight line (snapped to the 8 directions) from `start` towards `end`, clipped to the board. */
export function getLinePoints(
  start: GridPoint,
  end: GridPoint,
  cols: number,
  rows: number
): GridPoint[] {
  const deltaCol = end.col - start.col
  const deltaRow = end.row - start.row

  if (deltaCol === 0 && deltaRow === 0) return [start]

  const angle =
    Math.round(Math.atan2(deltaRow, deltaCol) / (Math.PI / 4)) * (Math.PI / 4)
  const stepCol = Math.round(Math.cos(angle))
  const stepRow = Math.round(Math.sin(angle))
  const length = Math.max(Math.abs(deltaCol), Math.abs(deltaRow))
  const points: GridPoint[] = []

  for (let i = 0; i <= length; i++) {
    const point = { col: start.col + stepCol * i, row: start.row + stepRow * i }

    if (!isInsideBoard(point, cols, rows)) break

    points.push(point)
  }

  return points
}

/** Finds the not-yet-found placement spelled (forwards or backwards) by the selection. */
export function findMatchingPlacement(
  letters: string[][],
  selection: GridPoint[],
  placements: WordPlacement[],
  foundIndexes: readonly number[]
): PlacementMatch | null {
  const text = selection.map(({ col, row }) => letters[row][col]).join('')
  const reversed = text.split('').reverse().join('')

  const index = placements.findIndex(
    ({ normalized }, i) =>
      !foundIndexes.includes(i) &&
      (normalized === text || normalized === reversed)
  )

  if (index < 0) return null

  const forwards = placements[index].normalized === text

  return { index, points: forwards ? selection : [...selection].reverse() }
}

/** Finds a word's cell coordinates in a matrix (ignoring spaces and accents) across all 8 directions. */
export function findWordInGrid(
  letters: string[][],
  word: string
): GridPoint[] | null {
  const normalized = normalizeWord(word).replace(/\s+/g, '')
  const rows = letters.length
  const cols = letters[0]?.length ?? 0

  if (!normalized || rows === 0 || cols === 0) return null

  const directions = DIRECTIONS_BY_DIFFICULTY.hard

  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      if (normalizeWord(letters[row][col]) !== normalized[0]) continue

      for (const [stepCol, stepRow] of directions) {
        const endCol = col + stepCol * (normalized.length - 1)
        const endRow = row + stepRow * (normalized.length - 1)

        if (!isInsideBoard({ col: endCol, row: endRow }, cols, rows)) continue

        const points: GridPoint[] = []
        let matched = true

        for (let i = 0; i < normalized.length; i++) {
          const point = { col: col + stepCol * i, row: row + stepRow * i }

          if (normalizeWord(letters[point.row][point.col]) !== normalized[i]) {
            matched = false
            break
          }

          points.push(point)
        }

        if (matched) return points
      }
    }
  }

  return null
}
