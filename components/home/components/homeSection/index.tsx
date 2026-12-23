import { type JSX } from 'react'
import { twMerge } from 'tailwind-merge'

import type { HomeSectionProps } from './types'

export default function HomeSection(props: HomeSectionProps): JSX.Element {
  const { children, id, className, bordered = true } = props

  return (
    <section
      className={twMerge(
        'mx-auto w-full max-w-5xl scroll-mt-24 py-[60px]',
        bordered && 'border-t border-divider',
        className
      )}
      id={id}
    >
      {children}
    </section>
  )
}
