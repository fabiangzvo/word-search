'use client'

import { useId, type JSX } from 'react'
import { twMerge } from 'tailwind-merge'

import type { SegmentedControlProps } from './types'

/** Accessible single choice control (native radios, so arrow keys work out of the box). */
export default function SegmentedControl<T extends string>(
  props: SegmentedControlProps<T>
): JSX.Element {
  const { label, options, value, onChange, className } = props
  const id = useId()

  return (
    <div className={className}>
      <span
        className="mb-1.5 block text-[15px] leading-tight text-default-600"
        id={id}
      >
        {label}
      </span>
      <div
        aria-labelledby={id}
        className="flex h-12 gap-0.5 rounded-large border-2 border-default-300 bg-content1 p-[3px]"
        role="radiogroup"
      >
        {options.map((option) => (
          <label key={option.value} className="flex-1 cursor-pointer">
            <input
              checked={option.value === value}
              className="peer sr-only"
              name={id}
              type="radio"
              value={option.value}
              onChange={() => onChange(option.value)}
            />
            <span
              className={twMerge(
                'flex h-full items-center justify-center rounded-[9px] px-3 font-medium text-default-600 transition-colors',
                'hover:text-foreground peer-checked:bg-primary/15 peer-checked:text-primary-700 dark:peer-checked:text-primary-300',
                'peer-focus-visible:outline peer-focus-visible:outline-[3px] peer-focus-visible:outline-offset-2 peer-focus-visible:outline-focus'
              )}
            >
              {option.label}
            </span>
          </label>
        ))}
      </div>
    </div>
  )
}
