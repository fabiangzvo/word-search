import type { ReactNode } from 'react'

import type { WordSearchGame } from '@hooks/useWordSearchGame'

export interface PlaygroundProviderProps {
  children: ReactNode
}

export type PlaygroundContextValue = WordSearchGame
