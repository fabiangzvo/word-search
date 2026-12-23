import type { ReactNode } from 'react'

export interface HomeSectionProps {
  children: ReactNode
  id?: string
  className?: string
  /** Draws the top divider used between landing sections. */
  bordered?: boolean
}
