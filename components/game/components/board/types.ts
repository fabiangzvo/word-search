import type { Cell } from '@/types/boardGrid'

export interface BoardProps {
  grid: string[][]
  foundCells: Cell[]
  /** Called once per finished selection. Return `false` when it is not a word. */
  checkWord?: (cells: Cell) => boolean | void
  className?: string
  gridClassName?: string
}
