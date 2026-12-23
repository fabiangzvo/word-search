'use client'

import { useCallback, useEffect, useRef, useState } from 'react'

import type { Difficult } from '@/types/puzzle'
import type { GeneratedBoard, GridPoint, RandomFn } from '@/types/wordGrid'
import {
  CUSTOM_THEME_ID,
  GAME_MESSAGES,
  type WordTheme,
} from '@components/home/constants'
import { createSeededRandom, pickRandom } from '@utils/random'
import {
  findMatchingPlacement,
  generateBoard,
  selectThemeWords,
} from '@utils/wordGrid'

export interface GameSettings {
  themeId: string
  difficulty: Difficult
  cols: number
  rows: number
}

export interface CustomPuzzle {
  words: string[]
  cols: number
  rows: number
}

export interface HintRequest {
  point: GridPoint
  /** Changes on every request so asking twice for the same hint re-triggers it. */
  nonce: number
}

export type SubmitResult =
  | { status: 'ignored' }
  | { status: 'wrong' }
  | { status: 'found'; index: number; points: GridPoint[]; completed: boolean }

interface GameSession {
  /** Identifies the board; changes every time a new one is generated. */
  id: number
  board: GeneratedBoard
  foundIndexes: number[]
  message: string
  hint: HintRequest | null
  elapsedSeconds: number | null
}

export interface UseWordSearchGameOptions {
  themes: WordTheme[]
  initialSettings: GameSettings
  /** Seed of the first board so server and client render the same one. */
  initialSeed: number
}

function buildBoard(
  settings: GameSettings,
  themes: WordTheme[],
  customWords: string[] | null,
  random: RandomFn
): GeneratedBoard {
  const isCustom = settings.themeId === CUSTOM_THEME_ID && customWords !== null
  const theme = themes.find(({ id }) => id === settings.themeId) ?? themes[0]
  const words = isCustom
    ? customWords
    : selectThemeWords(theme.words, settings.cols, settings.rows)

  return generateBoard({
    words,
    cols: settings.cols,
    rows: settings.rows,
    difficulty: settings.difficulty,
    growable: isCustom,
    random,
  })
}

const createSession = (id: number, board: GeneratedBoard): GameSession => ({
  id,
  board,
  foundIndexes: [],
  message: board.grew
    ? GAME_MESSAGES.grew(board.cols, board.rows)
    : GAME_MESSAGES.idle,
  hint: null,
  elapsedSeconds: null,
})

export function useWordSearchGame(options: UseWordSearchGameOptions) {
  const { themes, initialSettings, initialSeed } = options

  const [settings, setSettings] = useState<GameSettings>(initialSettings)
  const [customWords, setCustomWords] = useState<string[] | null>(null)
  const [session, setSession] = useState<GameSession>(() =>
    createSession(
      0,
      buildBoard(initialSettings, themes, null, createSeededRandom(initialSeed))
    )
  )
  const startedAt = useRef<number | null>(null)

  const { board, foundIndexes } = session
  const total = board.placements.length
  const isCompleted = foundIndexes.length === total

  const play = useCallback(
    (nextSettings: GameSettings, nextCustomWords: string[] | null) => {
      const nextBoard = buildBoard(
        nextSettings,
        themes,
        nextCustomWords,
        Math.random
      )

      startedAt.current = null
      setCustomWords(nextCustomWords)
      setSettings({
        ...nextSettings,
        cols: nextBoard.cols,
        rows: nextBoard.rows,
      })
      setSession((previous) => createSession(previous.id + 1, nextBoard))
    },
    [themes]
  )

  // The first board is seeded so SSR and hydration match; once mounted, swap it for a random theme.
  useEffect(() => {
    play(initialSettings, null)
  }, [play, initialSettings])

  const setDifficulty = useCallback(
    (difficulty: Difficult) => play({ ...settings, difficulty }, customWords),
    [play, settings, customWords]
  )

  const setSize = useCallback(
    (cols: number, rows: number) =>
      play({ ...settings, cols, rows }, customWords),
    [play, settings, customWords]
  )

  const shuffle = useCallback(
    () => play(settings, customWords),
    [play, settings, customWords]
  )

  const playCustom = useCallback(
    ({ words, cols, rows }: CustomPuzzle) =>
      play({ ...settings, themeId: CUSTOM_THEME_ID, cols, rows }, words),
    [play, settings]
  )

  const announce = useCallback(
    (message: string) => setSession((previous) => ({ ...previous, message })),
    []
  )

  const markStarted = useCallback(() => {
    if (startedAt.current === null) startedAt.current = Date.now()
  }, [])

  const requestHint = useCallback(() => {
    const index = board.placements.findIndex(
      (_, i) => !foundIndexes.includes(i)
    )

    if (index < 0) return announce(GAME_MESSAGES.allFound)

    const { word, points } = board.placements[index]

    setSession((previous) => ({
      ...previous,
      message: GAME_MESSAGES.hint(word),
      hint: { point: points[0], nonce: (previous.hint?.nonce ?? 0) + 1 },
    }))
  }, [board, foundIndexes, announce])

  const submitSelection = useCallback(
    (points: GridPoint[]): SubmitResult => {
      if (points.length < 2) return { status: 'ignored' }

      const match = findMatchingPlacement(
        board.letters,
        points,
        board.placements,
        foundIndexes
      )

      if (!match) {
        announce(GAME_MESSAGES.wrong)

        return { status: 'wrong' }
      }

      const remaining = total - foundIndexes.length - 1
      const completed = remaining === 0
      const elapsedSeconds = completed
        ? Math.round((Date.now() - (startedAt.current ?? Date.now())) / 1000)
        : null

      setSession((previous) => ({
        ...previous,
        foundIndexes: [...previous.foundIndexes, match.index],
        elapsedSeconds,
        message: completed
          ? GAME_MESSAGES.completed(elapsedSeconds ?? 0)
          : `${pickRandom(GAME_MESSAGES.praise)} ${GAME_MESSAGES.remaining(remaining)}`,
      }))

      return {
        status: 'found',
        index: match.index,
        points: match.points,
        completed,
      }
    },
    [board, foundIndexes, total, announce]
  )

  return {
    settings,
    sessionId: session.id,
    board,
    foundIndexes,
    totalWords: total,
    isCompleted,
    message: session.message,
    hint: session.hint,
    setDifficulty,
    setSize,
    shuffle,
    playCustom,
    announce,
    markStarted,
    requestHint,
    submitSelection,
  }
}

export type WordSearchGame = ReturnType<typeof useWordSearchGame>
