import { type JSX } from 'react'
import { twMerge } from 'tailwind-merge'

import { getWordColor } from '@components/wordSearchBoard/constants'

import type { ProgressHeaderProps } from './types'

export default function ProgressHeader(
  props: ProgressHeaderProps
): JSX.Element {
  const { title, counter, total, foundIndexes } = props

  return (
    <div>
      <div className="mb-3 mt-8 flex items-baseline justify-between gap-4">
        <h2 className="text-[clamp(1.6rem,5.4vw,2rem)] font-bold leading-[1.1] tracking-[-0.02em]">
          {title}
        </h2>
        <span className="whitespace-nowrap text-default-600">{counter}</span>
      </div>
      <div aria-hidden="true" className="mb-3.5 flex gap-[5px]">
        {Array.from({ length: total }, (_, i) => (
          <i
            key={i}
            className={twMerge(
              'h-2 flex-1 rounded bg-default-200 transition-colors duration-300',
              i < foundIndexes.length && getWordColor(foundIndexes[i]).bg
            )}
          />
        ))}
      </div>
    </div>
  )
}
