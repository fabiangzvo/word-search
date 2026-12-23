import type { HintRequest, SubmitResult } from '@hooks/useWordSearchGame'
import type { GeneratedBoard, GridPoint } from '@/types/wordGrid'

export interface BoardProps {
  board: GeneratedBoard
  /** Placement indexes already found, in the order they were found. */
  foundIndexes: number[]
  hint: HintRequest | null
  isCompleted: boolean
  onStart: () => void
  onSubmit: (points: GridPoint[]) => SubmitResult
  onAnnounce: (message: string) => void
}

export interface BurstData {
  id: number
  x: number
  y: number
  count: number
  force: number
  colors: readonly string[]
}
