import type { Difficult } from '@/types/puzzle'

export interface SettingsBarProps {
  difficulty: Difficult
  cols: number
  rows: number
  onDifficultyChange: (difficulty: Difficult) => void
  onSizeChange: (cols: number, rows: number) => void
}
