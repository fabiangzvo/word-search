import type { Difficult } from '@/types/puzzle'

export interface PuzzleDetailQuestion {
  _id: string
  label: string
  answer: string
}

export interface PuzzleDetailViewProps {
  id: string
  title: string
  description: string
  difficult: Difficult
  isPublic: boolean
  ownerName: string
  categories: string[]
  matrix: string[][]
  questions: PuzzleDetailQuestion[]
  isOwner: boolean
}
