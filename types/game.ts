import { ReactNode } from 'react'
import { Document, Types } from 'mongoose'

import type { IUserActive, IUserDetail } from './user'
import { type IPuzzleDetail } from './puzzle'
import { Cell } from './boardGrid'

interface Response {
  user: Types.ObjectId
  question: Types.ObjectId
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
