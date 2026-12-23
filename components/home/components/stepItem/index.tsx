import { JSX } from 'react'
import { twMerge } from 'tailwind-merge'

import { ACCENT_BACKGROUNDS } from '@components/home/constants'

import type { StepItem } from './types'

function StepItemComponent(props: StepItem): JSX.Element {
  const { title, description, step } = props

  return (
    <li className="text-default-600">
      <span
        aria-hidden="true"
        className={twMerge(
          'mb-2.5 grid size-[46px] place-items-center rounded-full text-[22px] font-bold text-ink',
          ACCENT_BACKGROUNDS[(step - 1) % ACCENT_BACKGROUNDS.length]
        )}
      >
        {step}
      </span>
      <b className="block text-[19px] font-bold text-foreground">{title}</b>
      {description}
    </li>
  )
}

export default StepItemComponent
