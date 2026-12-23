'use client'

import { createContext, useContext, type JSX } from 'react'

import { useWordSearchGame } from '@hooks/useWordSearchGame'
import { INITIAL_BOARD, WORD_THEMES } from '@components/home/constants'

import type { PlaygroundContextValue, PlaygroundProviderProps } from './types'

const PlaygroundContext = createContext<PlaygroundContextValue | null>(null)

const initialSettings = {
  themeId: WORD_THEMES[0].id,
  difficulty: INITIAL_BOARD.difficulty,
  cols: INITIAL_BOARD.cols,
  rows: INITIAL_BOARD.rows,
}

/** Shares the playable board with every landing section that controls or reads it. */
export default function PlaygroundProvider({
  children,
}: PlaygroundProviderProps): JSX.Element {
  const game = useWordSearchGame({
    themes: WORD_THEMES,
    initialSettings,
    initialSeed: INITIAL_BOARD.seed,
  })

  return (
    <PlaygroundContext.Provider value={game}>
      {children}
    </PlaygroundContext.Provider>
  )
}

export function usePlayground(): PlaygroundContextValue {
  const context = useContext(PlaygroundContext)

  if (!context)
    throw new Error('usePlayground must be used inside <PlaygroundProvider>')

  return context
}
