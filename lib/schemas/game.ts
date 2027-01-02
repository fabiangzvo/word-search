import { z } from 'zod'

import { GameModeEnum } from '@/types/game'

import { ObjectIdSchema } from './common'

const GAME_MODE_KEYS = Object.keys(GameModeEnum) as [
  keyof typeof GameModeEnum,
  ...(keyof typeof GameModeEnum)[],
]

export const CreateGameSchema = z.object({
  puzzle: ObjectIdSchema,
  owner: ObjectIdSchema,
})

export const UpdateGameModeSchema = z.object({
  mode: z.enum(GAME_MODE_KEYS),
})

export const UseHintSchema = z.object({
  questionId: ObjectIdSchema,
})

export type CreateGame = z.infer<typeof CreateGameSchema>
export type UpdateGameMode = z.infer<typeof UpdateGameModeSchema>
export type UseHint = z.infer<typeof UseHintSchema>
