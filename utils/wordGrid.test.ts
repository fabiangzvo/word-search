import { describe, expect, it } from 'vitest'

import type { Difficult } from '@/types/puzzle'

import { createSeededRandom } from './random'
import {
  BOARD_LIMITS,
  findMatchingPlacement,
  findWordInGrid,
  generateBoard,
  getLinePoints,
  normalizeWord,
  parseBoardSize,
  selectThemeWords,
  validateCustomWords,
} from './wordGrid'

describe('normalizeWord', () => {
  it('upper-cases and strips accents but keeps ñ', () => {
    expect(normalizeWord('limón')).toBe('LIMON')
    expect(normalizeWord('pingüino')).toBe('PINGUINO')
    expect(normalizeWord('maíz')).toBe('MAIZ')
    expect(normalizeWord('año')).toBe('AÑO')
  })
})

describe('parseBoardSize', () => {
  it('accepts integers inside the limits', () => {
    expect(parseBoardSize('5')).toBe(5)
    expect(parseBoardSize('20')).toBe(20)
  })

  it.each(['', '  ', '4', '21', '7.5', 'abc'])('rejects "%s"', (value) => {
    expect(parseBoardSize(value)).toBeNull()
  })
})

describe('validateCustomWords', () => {
  it('splits, trims and removes duplicates', () => {
    const result = validateCustomWords('Abuela, primos;perro\nfiesta, PERRO')

    expect(result).toEqual({
      words: ['abuela', 'primos', 'perro', 'fiesta'],
      error: null,
    })
  })

  it('reports invalid words', () => {
    expect(validateCustomWords('uno, dos tres, cuatro').error).toEqual({
      type: 'invalid-word',
      word: 'dos tres',
    })
  })

  it('enforces the amount of words', () => {
    expect(validateCustomWords('casa, perro').error).toEqual({
      type: 'too-few',
    })
    expect(
      validateCustomWords(
        'uno, dos, tres, cuatro, cinco, seis, siete, ocho, nueve'
      ).error
    ).toEqual({ type: 'too-many', count: 9 })
  })
})

describe('selectThemeWords', () => {
  const words = [
    'arepa',
    'limón',
    'queso',
    'salsa',
    'arroz',
    'canela',
    'cilantro',
  ]

  it('drops words longer than the board', () => {
    expect(selectThemeWords(words, 6, 6)).not.toContain('cilantro')
  })

  it('scales the amount of words with the board area', () => {
    expect(selectThemeWords(words, 5, 5)).toHaveLength(BOARD_LIMITS.MIN_WORDS)
    expect(selectThemeWords(words, 20, 20)).toHaveLength(words.length)
  })
})

describe('generateBoard', () => {
  const difficulties: Difficult[] = ['easy', 'medium', 'hard']

  it.each(difficulties)('places every word on a %s board', (difficulty) => {
    const words = ['luna', 'cometa', 'marte', 'órbita', 'astro']
    const board = generateBoard({
      words,
      cols: 10,
      rows: 8,
      difficulty,
      random: createSeededRandom(7),
    })

    expect(board.cols).toBe(10)
    expect(board.rows).toBe(8)
    expect(board.letters).toHaveLength(8)
    expect(board.letters.every((row) => row.length === 10)).toBe(true)
    expect(board.placements).toHaveLength(words.length)

    board.placements.forEach(({ normalized, points }, i) => {
      expect(board.placements[i].word).toBe(words[i])
      expect(
        points.map(({ col, row }) => board.letters[row][col]).join('')
      ).toBe(normalized)
    })
  })

  it('only uses allowed directions on easy boards', () => {
    const board = generateBoard({
      words: ['luna', 'sol', 'mono', 'rio'],
      cols: 8,
      rows: 8,
      difficulty: 'easy',
      random: createSeededRandom(3),
    })

    board.placements.forEach(({ points }) => {
      const first = points[0]
      const last = points[points.length - 1]

      expect(last.col >= first.col && last.row >= first.row).toBe(true)
      expect(last.col === first.col || last.row === first.row).toBe(true)
    })
  })

  it('is deterministic for a given seed', () => {
    const options = {
      words: ['luna', 'sol', 'mono'],
      cols: 7,
      rows: 7,
      difficulty: 'medium' as const,
    }

    expect(
      generateBoard({ ...options, random: createSeededRandom(1) })
    ).toEqual(generateBoard({ ...options, random: createSeededRandom(1) }))
  })

  it('grows the board when custom words do not fit', () => {
    const board = generateBoard({
      words: ['cordillera', 'montaña', 'volcan'],
      cols: 6,
      rows: 6,
      difficulty: 'easy',
      growable: true,
      random: createSeededRandom(5),
    })

    expect(board.grew).toBe(true)
    expect(Math.max(board.cols, board.rows)).toBeGreaterThanOrEqual(10)
  })

  it('throws without words', () => {
    expect(() =>
      generateBoard({ words: [], cols: 5, rows: 5, difficulty: 'easy' })
    ).toThrow()
  })
})

describe('getLinePoints', () => {
  it('returns the start for a single cell', () => {
    expect(getLinePoints({ col: 2, row: 2 }, { col: 2, row: 2 }, 5, 5)).toEqual(
      [{ col: 2, row: 2 }]
    )
  })

  it('snaps to the nearest of the 8 directions', () => {
    const points = getLinePoints({ col: 0, row: 0 }, { col: 4, row: 1 }, 5, 5)

    expect(points.map(({ col, row }) => [col, row])).toEqual([
      [0, 0],
      [1, 0],
      [2, 0],
      [3, 0],
      [4, 0],
    ])
  })

  it('draws diagonals and clips to the board', () => {
    const points = getLinePoints({ col: 3, row: 3 }, { col: 7, row: 7 }, 5, 5)

    expect(points).toEqual([
      { col: 3, row: 3 },
      { col: 4, row: 4 },
    ])
  })
})

describe('findMatchingPlacement', () => {
  const letters = [
    ['L', 'U', 'N', 'A'],
    ['X', 'X', 'X', 'X'],
  ]
  const placements = [
    {
      word: 'luna',
      normalized: 'LUNA',
      points: [0, 1, 2, 3].map((col) => ({ col, row: 0 })),
    },
  ]
  const forwards = [0, 1, 2, 3].map((col) => ({ col, row: 0 }))

  it('matches forwards and keeps the order', () => {
    expect(findMatchingPlacement(letters, forwards, placements, [])).toEqual({
      index: 0,
      points: forwards,
    })
  })

  it('matches backwards and reorders the points', () => {
    const backwards = [...forwards].reverse()

    expect(findMatchingPlacement(letters, backwards, placements, [])).toEqual({
      index: 0,
      points: forwards,
    })
  })

  it('ignores found words and wrong selections', () => {
    expect(findMatchingPlacement(letters, forwards, placements, [0])).toBeNull()
    expect(
      findMatchingPlacement(
        letters,
        [0, 1].map((col) => ({ col, row: 1 })),
        placements,
        []
      )
    ).toBeNull()
  })
})

describe('findWordInGrid', () => {
  const letters = [
    ['S', 'O', 'L', 'X'],
    ['E', 'L', 'P', 'R'],
    ['X', 'A', 'X', 'I'],
    ['X', 'M', 'A', 'M'],
  ]

  it('finds horizontal words ignoring case and accents', () => {
    expect(findWordInGrid(letters, 'sól')).toEqual([
      { col: 0, row: 0 },
      { col: 1, row: 0 },
      { col: 2, row: 0 },
    ])
  })

  it('finds words ignoring spaces', () => {
    expect(findWordInGrid(letters, 'El Pr')).toEqual([
      { col: 0, row: 1 },
      { col: 1, row: 1 },
      { col: 2, row: 1 },
      { col: 3, row: 1 },
    ])
  })

  it('returns null when the word is not present', () => {
    expect(findWordInGrid(letters, 'LUNA')).toBeNull()
  })
})
