'use server'

import Game from '@lib/models/game'
import mongooseConnect from '@lib/db'
import { UpdateQuery, Types } from 'mongoose'

import {
  type GameMode,
  type InsertGame,
  type IGameClient,
  type IGameDetailClient,
  type IGame,
  type IGameHistoryItem,
  type IGameHistoryStats,
  type PaginatedGameHistoryParams,
  type PaginatedGameHistoryResponse,
} from '@/types/game'
import { type Difficult } from '@/types/puzzle'

export async function insertGame(game: InsertGame): Promise<IGameClient> {
  const response = await new Game(game).save()

  const insertedGame = response.toJSON({ flattenObjectIds: true }) as unknown

  return insertedGame as IGameClient
}

export async function getDetailGame(
  gameId: string
): Promise<IGameDetailClient | null> {
  const response = await Game.findById(gameId)
    .populate('puzzle')
    .populate({ path: 'puzzle', populate: { path: 'owner' } })
    .populate('users.user', '-password')
    .populate('winner')
    .exec()

  if (!response) return null

  const record = response.toJSON({
    flattenObjectIds: true,
  }) as unknown

  return record as IGameDetailClient
}

export async function updateGame(
  gameId: string,
  game: UpdateQuery<IGame>
): Promise<IGameClient> {
  const response = await Game.findByIdAndUpdate(gameId, game, {
    new: true,
  })

  return response?.toJSON({ flattenObjectIds: true }) as unknown as IGameClient
}

interface RawHistoryGame {
  _id: Types.ObjectId
  mode?: GameMode
  startedAt?: Date | null
  finishedAt: Date
  winner?: Types.ObjectId | null
  users?: Array<{ user: Types.ObjectId }>
  responses?: Array<{ user: Types.ObjectId }>
  puzzle: {
    _id: Types.ObjectId
    title: string
    difficult: Difficult
    questions?: Array<unknown>
  }
}

export async function getUserHistoryStats(
  userId: string
): Promise<IGameHistoryStats> {
  await mongooseConnect()

  const userObjectId = new Types.ObjectId(userId)

  const games = (await Game.aggregate([
    {
      $match: {
        'users.user': userObjectId,
        finishedAt: { $ne: null },
      },
    },
    {
      $lookup: {
        from: 'puzzles',
        localField: 'puzzle',
        foreignField: '_id',
        as: 'puzzle',
      },
    },
    { $unwind: '$puzzle' },
    {
      $project: {
        mode: 1,
        startedAt: 1,
        finishedAt: 1,
        winner: 1,
        responses: 1,
        'puzzle.difficult': 1,
      },
    },
  ])) as unknown as RawHistoryGame[]

  let totalWon = 0
  let totalWordsFound = 0
  let totalDurationMs = 0
  let durationCount = 0
  let bestWinDurationMs: number | null = null
  let bestWordsInGame = 0
  const difficultyCounts: Record<string, number> = {}
  const modeCounts: Record<string, number> = {}

  for (const game of games) {
    const countsByUser = (game.responses ?? []).reduce<Record<string, number>>(
      (acc, response) => {
        const key = String(response.user)

        acc[key] = (acc[key] ?? 0) + 1

        return acc
      },
      {}
    )

    const myWords = countsByUser[userId] ?? 0
    const maxWords = Math.max(0, ...Object.values(countsByUser))
    const isWinner = game.winner
      ? String(game.winner) === userId
      : myWords > 0 && myWords === maxWords

    if (isWinner) totalWon += 1

    totalWordsFound += myWords
    if (myWords > bestWordsInGame) bestWordsInGame = myWords

    if (game.startedAt && game.finishedAt) {
      const duration =
        new Date(game.finishedAt).getTime() - new Date(game.startedAt).getTime()

      if (duration >= 0) {
        totalDurationMs += duration
        durationCount += 1
        if (
          isWinner &&
          (bestWinDurationMs === null || duration < bestWinDurationMs)
        ) {
          bestWinDurationMs = duration
        }
      }
    }

    const difficult = game.puzzle?.difficult

    if (difficult) {
      difficultyCounts[difficult] = (difficultyCounts[difficult] ?? 0) + 1
    }

    const mode: GameMode = game.mode === 'clue' ? 'clue' : 'word'

    modeCounts[mode] = (modeCounts[mode] ?? 0) + 1
  }

  const pickTop = <T extends string>(
    counts: Record<string, number>
  ): T | null => {
    const entries = Object.entries(counts)

    if (entries.length === 0) return null

    entries.sort((a, b) => b[1] - a[1])

    return entries[0][0] as T
  }

  const totalFinished = games.length

  return {
    totalFinished,
    totalWon,
    winRate:
      totalFinished > 0 ? Math.round((totalWon / totalFinished) * 100) : 0,
    totalWordsFound,
    totalDurationMs,
    avgDurationMs:
      durationCount > 0 ? Math.round(totalDurationMs / durationCount) : null,
    bestWinDurationMs,
    bestWordsInGame,
    favoriteDifficulty: pickTop<Difficult>(difficultyCounts),
    favoriteMode: pickTop<GameMode>(modeCounts),
  }
}

export async function getPaginatedUserHistory(
  params: PaginatedGameHistoryParams
): Promise<PaginatedGameHistoryResponse> {
  await mongooseConnect()

  const {
    userId,
    search = '',
    result = 'all',
    mode = 'all',
    page = 1,
    pageSize = 8,
  } = params

  const userObjectId = new Types.ObjectId(userId)
  const trimmedSearch = search.trim()

  const matchStage: Record<string, unknown> = {
    'users.user': userObjectId,
    finishedAt: { $ne: null },
  }

  if (result === 'won') {
    matchStage.winner = userObjectId
  } else if (result === 'lost') {
    matchStage.winner = { $ne: userObjectId }
  }

  if (mode === 'clue') {
    matchStage.mode = 'clue'
  } else if (mode === 'word') {
    matchStage.$or = [{ mode: 'word' }, { mode: { $exists: false } }]
  }

  const pipeline: Record<string, unknown>[] = [
    { $match: matchStage },
    {
      $lookup: {
        from: 'puzzles',
        localField: 'puzzle',
        foreignField: '_id',
        as: 'puzzle',
      },
    },
    { $unwind: '$puzzle' },
  ]

  if (trimmedSearch) {
    const escaped = trimmedSearch.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

    pipeline.push({
      $match: {
        'puzzle.title': { $regex: escaped, $options: 'i' },
      },
    })
  }

  pipeline.push(
    { $sort: { finishedAt: -1 } },
    {
      $facet: {
        data: [
          { $skip: Math.max(0, (page - 1) * pageSize) },
          { $limit: pageSize },
          {
            $project: {
              mode: 1,
              startedAt: 1,
              finishedAt: 1,
              winner: 1,
              users: 1,
              responses: 1,
              'puzzle._id': 1,
              'puzzle.title': 1,
              'puzzle.difficult': 1,
              'puzzle.questions': 1,
            },
          },
        ],
        totalCount: [{ $count: 'count' }],
      },
    }
  )

  const [aggregated] = (await Game.aggregate(
    pipeline as never[]
  )) as unknown as Array<{
    data: RawHistoryGame[]
    totalCount: Array<{ count: number }>
  }>

  const total = aggregated?.totalCount[0]?.count ?? 0
  const data: IGameHistoryItem[] = (aggregated?.data ?? []).map((game) => {
    const countsByUser = (game.responses ?? []).reduce<Record<string, number>>(
      (acc, response) => {
        const key = String(response.user)

        acc[key] = (acc[key] ?? 0) + 1

        return acc
      },
      {}
    )

    const rankedUsers = (game.users ?? [])
      .map((entry) => ({
        userId: String(entry.user),
        count: countsByUser[String(entry.user)] ?? 0,
      }))
      .sort((a, b) => b.count - a.count)

    const myRankIndex = rankedUsers.findIndex(
      (entry) => entry.userId === userId
    )
    const position = myRankIndex >= 0 ? myRankIndex + 1 : 0
    const myWordsCount = countsByUser[userId] ?? 0
    const maxWords = rankedUsers[0]?.count ?? 0
    const isWinner = game.winner
      ? String(game.winner) === userId
      : myWordsCount > 0 && myWordsCount === maxWords
    const duration =
      game.startedAt && game.finishedAt
        ? new Date(game.finishedAt).getTime() -
          new Date(game.startedAt).getTime()
        : null

    return {
      _id: String(game._id),
      puzzleId: String(game.puzzle._id),
      puzzleTitle: game.puzzle.title,
      difficult: game.puzzle.difficult,
      mode: game.mode === 'clue' ? 'clue' : 'word',
      startedAt: game.startedAt ? new Date(game.startedAt).toISOString() : null,
      finishedAt: new Date(game.finishedAt).toISOString(),
      durationMs: duration !== null && duration >= 0 ? duration : null,
      playersCount: game.users?.length ?? 0,
      myWordsCount,
      totalWords: game.puzzle.questions?.length ?? 0,
      position,
      isWinner,
    }
  })

  return {
    data,
    total,
    pages: Math.ceil(total / pageSize),
  }
}
