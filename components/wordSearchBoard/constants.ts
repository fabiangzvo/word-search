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

export const BOARD_MESSAGES = {
  tapLastLetter: 'Ahora toca la última letra.',
  startedAt: (letter: string) => `Empieza en ${letter}. Ve a la última letra.`,
  cursorAt: (letter: string) => `Letra ${letter}`,
  ariaLabel:
    'Sopa de letras. Muévete con las flechas y pulsa Enter en la primera y la última letra de cada palabra.',
  ariaLabelReadOnly: 'Sopa de letras',
} as const
