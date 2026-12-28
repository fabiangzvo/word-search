import { IUserActive } from '@/types/user'

export interface WaitingRoomProps {
  gameId: string
  puzzleTitle: string
  currentUserId?: string
  colorIndexByUser: Map<string, number>
  users: IUserActive[]
  onStartGame: () => void
  isOpen: boolean
  showStartButton: boolean
}
