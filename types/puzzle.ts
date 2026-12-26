import {
  FilterQuery,
  ProjectionFields,
  Document,
  Types,
  QueryOptions,
} from 'mongoose'

import { PaginateResult } from '@utils/paginate'

import { ICategoryDetail } from './category'
import { IUserDetail } from './user'

export interface Question {
  label: string
  answer: string
  _id: string
}

export type Difficult = 'easy' | 'medium' | 'hard'

export enum DifficultEnum {
  easy = 'Fácil',
  medium = 'Medio',
  hard = 'Difícil',
}

export interface IPuzzle extends Document {
  title: string
  description: string
  difficult: Difficult
  cols: number
  questions: Question[]
  matrix: string[][]
  isPublic: boolean
  owner: Types.ObjectId
  categories: Types.ObjectId[]
  prompt: string
}

export type InsertPuzzle = Pick<
  IPuzzle,
  | 'title'
  | 'questions'
  | 'matrix'
  | 'isPublic'
  | 'owner'
  | 'categories'
  | 'difficult'
  | 'cols'
  | 'description'
  | 'prompt'
>

export interface GetPuzzle {
  filters?: FilterQuery<IPuzzle>
  projection?: ProjectionFields<IPuzzle>
  options?: QueryOptions<IPuzzle>
}

export interface PaginatePuzzle {
  filters: FilterQuery<IPuzzle>
  page: number
  pageSize: number
  projection?: ProjectionFields<IPuzzle>
  orderBy?: string
  sort?: 1 | -1
}

export interface PaginatePuzzleResponse<T> extends PaginateResult<T> {
  pages: number
}

export interface IPuzzleClient {
  _id: string
  title: string
  difficult: Difficult
  cols: number
  questions: Question[]
  matrix: string[][]
  isPublic: boolean
  owner: string
  categories: string[]
  prompt: string
}

export interface IPuzzleItem {
  _id: string
  title: string
  difficult: Difficult
  cols?: number
  questionCount: number
  isPublic: boolean
  categories: ICategoryDetail[]
  description: string
  prompt: string
}

export interface IPuzzleDetail {
  _id: string
  title: string
  difficult: Difficult
  cols: number
  questions: Question[]
  matrix: string[][]
  isPublic: boolean
  owner: IUserDetail
  categories: ICategoryDetail[]
  description: string
  prompt: string
}

export interface IPuzzleStats {
  totalPuzzles: number
  publicPuzzles: number
  gamesPlayed: number
  gamesWon: number
}
