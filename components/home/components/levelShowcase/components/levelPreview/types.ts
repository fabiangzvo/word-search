import type { LevelPreviewWord } from '@components/home/constants'

export interface LevelPreviewProps {
  words: LevelPreviewWord[]
  className?: string
  showFrame?: boolean
}
