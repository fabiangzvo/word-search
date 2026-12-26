import type { Difficult, IPuzzleItem } from '@/types/puzzle'

export type OrderOption = 'newest' | 'oldest' | 'title'

export interface ExploreProps {
  puzzles: IPuzzleItem[]
}

export interface Filters {
  title: string
  category: string
  difficult?: Difficult
  order: OrderOption
}
