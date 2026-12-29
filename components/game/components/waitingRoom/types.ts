import { type GameMode } from '@/types/game'
import { IUserActive } from '@/types/user'

export interface WaitingRoomProps {
  gameId: string
  puzzleTitle: string
  mode: GameMode
  isUpdatingMode?: boolean
  onModeChange: (mode: GameMode) => void
  currentUserId?: string
  colorIndexByUser: Map<string, number>
  users: IUserActive[]
  onStartGame: () => void
  isOpen: boolean
  showStartButton: boolean
}
