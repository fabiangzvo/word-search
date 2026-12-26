import type { FoundWord, GridPoint, HintRequest } from '@/types/wordGrid'

export interface WordSearchBoardProps {
  /** Indexed as letters[row][col]. */
  letters: string[][]
  /** Words already found, in the order they were found. */
  found: FoundWord[]
  /** Shows the board without interaction (previews). */
  readOnly?: boolean
  /** Keeps the board visible but ignores new selections (e.g. game finished). */
  disabled?: boolean
  /** Plays the end-of-game celebration. */
  celebrate?: boolean
  hint?: HintRequest | null
  /** Classes of the outer wrapper (sizing). */
  className?: string
  /** Classes of the `<svg>` itself (blur, pointer-events...). */
  boardClassName?: string
  onStart?: () => void
  /** Receives the selected line. Return `false` to flag it as a wrong guess. */
  onSubmit?: (points: GridPoint[]) => boolean | void
  /** Interaction messages (cursor letter, next step). Defaults to an internal screen-reader region. */
  onAnnounce?: (message: string) => void
}

export interface BurstData {
  id: number
  x: number
  y: number
  count: number
  force: number
  colors: readonly string[]
}
