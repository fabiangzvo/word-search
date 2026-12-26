'use client'

import { useId, type JSX } from 'react'
import { twMerge } from 'tailwind-merge'

import type { SegmentedControlProps } from './types'

/** Accessible single choice control (native radios, so arrow keys work out of the box). */
export default function SegmentedControl<T extends string>(
  props: SegmentedControlProps<T>
): JSX.Element {
  const {
    label,
    options,
    value,
    onChange,
    className,
    hideLabel = false,
    size = 'md',
  } = props
  const id = useId()

  const isSmall = size === 'sm'

  return (
    <div className={className}>
      <span
        className={
          hideLabel
            ? 'sr-only'
            : 'mb-1.5 block text-[15px] leading-tight text-default-600'
        }
        id={id}
      >
        {label}
      </span>
      <div
        aria-labelledby={id}
        className={twMerge(
          'flex gap-0.5 border-2 border-divider bg-content1 p-[3px]',
          isSmall
            ? 'h-11 rounded-medium'
            : 'h-12 rounded-large border-default-300'
        )}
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
                'flex h-full items-center justify-center whitespace-nowrap font-medium text-default-600 transition-colors',
                isSmall
                  ? 'rounded-small px-3 text-sm peer-checked:font-bold'
                  : 'rounded-[9px] px-3',
                'hover:text-foreground peer-checked:bg-primary-100 peer-checked:text-primary-700 dark:peer-checked:bg-primary/20 dark:peer-checked:text-primary-300',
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
