import type { Difficult } from '@/types/puzzle'
import { DifficultEnum } from '@/types/puzzle'

export const SECTION_IDS = {
  playground: 'jugar',
  levels: 'niveles',
  multiplayer: 'multijugador',
  faq: 'preguntas',
} as const

export const CUSTOM_THEME_ID = 'custom'

export interface WordTheme {
  id: string
  label: string
  words: string[]
}

export const WORD_THEMES: WordTheme[] = [
  {
    id: 'food',
    label: 'Comida',
    words: [
      'arepa',
      'limón',
      'queso',
      'salsa',
      'arroz',
      'canela',
      'maíz',
      'cilantro',
    ],
  },
  {
    id: 'space',
    label: 'Espacio',
    words: [
      'luna',
      'cometa',
      'marte',
      'órbita',
      'astro',
      'saturno',
      'galaxia',
      'nebulosa',
    ],
  },
  {
    id: 'jungle',
    label: 'Selva',
    words: [
      'jaguar',
      'tucán',
      'mono',
      'rana',
      'liana',
      'puma',
      'ceiba',
      'orquídea',
    ],
  },
]

/** Settings of the first (server rendered) board. The seed keeps SSR and hydration identical. */
export const INITIAL_BOARD = {
  difficulty: 'easy' as Difficult,
  cols: 10,
  rows: 10,
  seed: 20260101,
} as const

export const DEFAULT_CUSTOM_PUZZLE = {
  words: 'abuela, primos, perro, fiesta, natilla',
  cols: '12',
  rows: '9',
} as const

export const DIFFICULTY_OPTIONS = (
  ['easy', 'medium', 'hard'] as Difficult[]
).map((value) => ({ value, label: DifficultEnum[value] }))

/** Background of the numbered circles / ranking rows. */
export const ACCENT_BACKGROUNDS = [
  'bg-pastel-yellow',
  'bg-pastel-pink',
  'bg-pastel-mint',
  'bg-pastel-sky',
] as const

const formatTime = (seconds: number): string =>
  `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`

export const GAME_MESSAGES = {
  idle: 'Arrastra, o toca la primera y la última letra.',
  grew: (cols: number, rows: number) =>
    `Agrandé el tablero a ${cols} × ${rows} para que cupieran tus palabras.`,
  wrong: 'Esa no está en la lista. Prueba otra línea.',
  praise: ['¡Bien!', '¡Eso!', '¡Buen ojo!'],
  remaining: (count: number) => (count === 1 ? 'Falta 1.' : `Faltan ${count}.`),
  completed: (seconds: number) => `Tu tiempo: ${formatTime(seconds)}.`,
  hint: (word: string) => `«${word}» empieza en la letra marcada.`,
  allFound: 'Ya encontraste todas. Pide otro tablero.',
  title: (count: number) => `Encuentra ${count} palabras`,
  titleCompleted: '¡Las encontraste todas!',
  counter: (found: number, total: number) => `${found} de ${total}`,
} as const

export const SIZE_ERROR = 'Escribe números enteros entre 5 y 20.'

export const CUSTOM_WORDS_ERRORS = {
  invalidWord: (word: string) =>
    `«${word.slice(0, 24)}» no sirve: usa una sola palabra de 3 a 12 letras.`,
  tooFew: 'Escribe al menos 3 palabras distintas.',
  tooMany: (count: number) => `Son ${count} palabras. Deja 8 como máximo.`,
  size: 'Tamaño: escribe números enteros entre 5 y 20.',
} as const

export interface LevelPreviewWord {
  word: string
  col: number
  row: number
  stepCol: number
  stepRow: number
}

export interface LevelPreviewData {
  difficulty: Difficult
  description: string
  words: LevelPreviewWord[]
}

const previewWord = (
  word: string,
  col: number,
  row: number,
  stepCol: number,
  stepRow: number
): LevelPreviewWord => ({ word, col, row, stepCol, stepRow })

export const LEVEL_PREVIEWS: LevelPreviewData[] = [
  {
    difficulty: 'easy',
    description: 'En horizontal y vertical.',
    words: [previewWord('LUNA', 0, 0, 1, 0), previewWord('SOL', 4, 1, 0, 1)],
  },
  {
    difficulty: 'medium',
    description: 'También en diagonal.',
    words: [
      previewWord('LUNA', 1, 0, 1, 0),
      previewWord('MONO', 0, 1, 1, 1),
      previewWord('SOL', 4, 1, 0, 1),
    ],
  },
  {
    difficulty: 'hard',
    description: 'También al revés.',
    words: [
      previewWord('LUNA', 4, 0, -1, 0),
      previewWord('MONO', 0, 1, 1, 1),
      previewWord('SOL', 4, 3, 0, -1),
      previewWord('RIO', 2, 4, -1, 0),
    ],
  },
]
