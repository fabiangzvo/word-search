import type { DropdownProps } from '@heroui/react'

export interface ActionProps {
  isPublic: boolean
  puzzleId: string
  title: string
  refreshData?: () => void
  onVisibilityChange?: (isPublic: boolean) => void
  onDeleted?: () => void
  hidePlay?: boolean
  placement?: DropdownProps['placement']
  ariaLabel?: string
}
