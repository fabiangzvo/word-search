import type { Difficult } from '@/types/puzzle'

export type DifficultyFilter = 'all' | Difficult

export interface PuzzleTableProps {
  hideOptions?: boolean
  userId: string
}

export interface SearchState {
  page: number
  search: string
  difficult: DifficultyFilter
}
