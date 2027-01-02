import { ReactNode } from 'react'
import { Document, Types } from 'mongoose'

import type { IUserActive, IUserDetail } from './user'
import { type IPuzzleDetail } from './puzzle'
import { Cell } from './boardGrid'

interface Response {
  user: Types.ObjectId
  question: Types.ObjectId
}

export interface GameHint {
  user: Types.ObjectId
  question: Types.ObjectId
}

export interface GameHintClient {
  user: string
  question: string
}

export type GameMode = 'word' | 'clue'

export enum GameModeEnum {
  word = 'Palabra',
  clue = 'Pista',
}

export interface IGame extends Document {
  puzzle: Types.ObjectId
  users: { user: Types.ObjectId; color: string }[]
  matrix?: string[][]
  mode: GameMode
  hints?: GameHint[]
  startedAt: Date
  finishedAt: Date
  responses: Response[]
  winner: Types.ObjectId
  owner: Types.ObjectId
}

export interface InsertGame {
  puzzle: string
  owner: string
  matrix?: string[][]
  mode?: GameMode
}

export interface IGameClient {
  _id: string
  puzzle: string
  users: string[]
  matrix?: string[][]
  mode?: GameMode
  hints?: GameHintClient[]
  startedAt: Date
  finishedAt: Date
  responses: { user: string; question: string }[]
  winner: string
}

export interface IGameDetailClient {
  _id: string
  puzzle: IPuzzleDetail
  users: { user: IUserDetail; color: number }[]
  matrix?: string[][]
  mode?: GameMode
  hints?: GameHintClient[]
  startedAt: Date
  finishedAt: Date
  responses: {
    user: string
    question: string
    coords: Cell
  }[]
  winner: IUserDetail
  owner: string
}

export type Player = IUserActive & {
  endContent?: ReactNode
  foundWords?: number
  initialName?: string
}

export type GameHistoryResultFilter = 'all' | 'won' | 'lost'
export type GameHistoryModeFilter = 'all' | GameMode

export interface IGameHistoryItem {
  _id: string
  puzzleId: string
  puzzleTitle: string
  difficult: IPuzzleDetail['difficult']
  mode: GameMode
  startedAt: string | null
  finishedAt: string
  durationMs: number | null
  playersCount: number
  myWordsCount: number
  totalWords: number
  position: number
  isWinner: boolean
}

export interface IGameHistoryStats {
  totalFinished: number
  totalWon: number
  winRate: number
  totalWordsFound: number
  totalDurationMs: number
  avgDurationMs: number | null
  bestWinDurationMs: number | null
  bestWordsInGame: number
  favoriteDifficulty: IPuzzleDetail['difficult'] | null
  favoriteMode: GameMode | null
}

export interface PaginatedGameHistoryParams {
  userId: string
  search?: string
  result?: GameHistoryResultFilter
  mode?: GameHistoryModeFilter
  page: number
  pageSize: number
}

export interface PaginatedGameHistoryResponse {
  data: IGameHistoryItem[]
  total: number
  pages: number
}
