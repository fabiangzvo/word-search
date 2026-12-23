import type { HeroAction } from '../hero/types'

export interface RankingEntry {
  name: string
  score: number
  /** Width of the row relative to the leader, from 0 to 100. */
  percent: number
}

export interface MultiplayerProps {
  title: string
  description: string
  action: HeroAction
  ranking: RankingEntry[]
  rankingNote: string
}
