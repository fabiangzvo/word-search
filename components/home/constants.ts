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

/**
 * Highlight colors. Full class names so Tailwind can detect them.
 * Dark mode softens the fill because the capsule is not multiplied there.
 */
export const WORD_COLORS = [
  {
    bg: 'bg-pastel-yellow',
    border: 'border-pastel-yellow',
    fill: 'fill-pastel-yellow dark:fill-pastel-yellow/60',
    stroke: 'stroke-pastel-yellow dark:stroke-pastel-yellow/60',
  },
  {
    bg: 'bg-pastel-pink',
    border: 'border-pastel-pink',
    fill: 'fill-pastel-pink dark:fill-pastel-pink/60',
    stroke: 'stroke-pastel-pink dark:stroke-pastel-pink/60',
  },
  {
    bg: 'bg-pastel-mint',
    border: 'border-pastel-mint',
    fill: 'fill-pastel-mint dark:fill-pastel-mint/60',
    stroke: 'stroke-pastel-mint dark:stroke-pastel-mint/60',
  },
  {
    bg: 'bg-pastel-sky',
    border: 'border-pastel-sky',
    fill: 'fill-pastel-sky dark:fill-pastel-sky/60',
    stroke: 'stroke-pastel-sky dark:stroke-pastel-sky/60',
  },
  {
    bg: 'bg-pastel-peach',
    border: 'border-pastel-peach',
    fill: 'fill-pastel-peach dark:fill-pastel-peach/60',
    stroke: 'stroke-pastel-peach dark:stroke-pastel-peach/60',
  },
  {
    bg: 'bg-pastel-lilac',
    border: 'border-pastel-lilac',
    fill: 'fill-pastel-lilac dark:fill-pastel-lilac/60',
    stroke: 'stroke-pastel-lilac dark:stroke-pastel-lilac/60',
  },
  {
    bg: 'bg-pastel-lime',
    border: 'border-pastel-lime',
    fill: 'fill-pastel-lime dark:fill-pastel-lime/60',
    stroke: 'stroke-pastel-lime dark:stroke-pastel-lime/60',
  },
  {
    bg: 'bg-pastel-coral',
    border: 'border-pastel-coral',
    fill: 'fill-pastel-coral dark:fill-pastel-coral/60',
    stroke: 'stroke-pastel-coral dark:stroke-pastel-coral/60',
  },
] as const

export type WordColor = (typeof WORD_COLORS)[number]

export const getWordColor = (index: number): WordColor =>
  WORD_COLORS[index % WORD_COLORS.length]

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
  tapLastLetter: 'Ahora toca la última letra.',
  startedAt: (letter: string) => `Empieza en ${letter}. Ve a la última letra.`,
  cursorAt: (letter: string) => `Letra ${letter}`,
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
