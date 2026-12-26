import { ReactNode } from 'react'

export interface ListItemProps {
  label: string
  value: string | number
  icon?: ReactNode
  iconBg?: string
}
