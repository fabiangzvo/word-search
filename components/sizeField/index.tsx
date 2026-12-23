'use client'

import { useId, type JSX, type KeyboardEvent } from 'react'
import { twMerge } from 'tailwind-merge'

import { BOARD_LIMITS } from '@utils/wordGrid'

import type { SizeFieldProps } from './types'

const inputClassName =
  'h-full w-[50px] rounded-xl bg-transparent p-0 text-center font-medium text-inherit outline-none focus-visible:ring-2 focus-visible:ring-focus [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none'

export default function SizeField(props: SizeFieldProps): JSX.Element {
  const {
    label,
    colsValue,
    rowsValue,
    onColsChange,
    onRowsChange,
    onCommit,
    describedBy,
    className,
    labelClassName,
  } = props
  const labelId = useId()

  const commitOnEnter = (event: KeyboardEvent<HTMLInputElement>): void => {
    if (event.key === 'Enter' && onCommit) {
      event.preventDefault()
      onCommit()
    }
  }

  const sharedProps = {
    type: 'number',
    inputMode: 'numeric',
    min: BOARD_LIMITS.MIN_SIZE,
    max: BOARD_LIMITS.MAX_SIZE,
    step: 1,
    className: inputClassName,
    'aria-describedby': describedBy,
    onBlur: onCommit,
    onKeyDown: commitOnEnter,
  } as const

  return (
    <div>
      <span
        className={twMerge(
          'mb-1.5 block text-[15px] leading-tight text-default-600',
          labelClassName
        )}
        id={labelId}
      >
        {label}
      </span>
      <div
        aria-labelledby={labelId}
        className={twMerge(
          'flex h-12 items-center justify-center rounded-large border-2 border-default-300 bg-content1 text-foreground',
          className
        )}
        role="group"
      >
        <input
          {...sharedProps}
          aria-label="Columnas"
          value={colsValue}
          onChange={(event) => onColsChange(event.target.value)}
        />
        <span aria-hidden="true" className="opacity-60">
          ×
        </span>
        <input
          {...sharedProps}
          aria-label="Filas"
          value={rowsValue}
          onChange={(event) => onRowsChange(event.target.value)}
        />
      </div>
    </div>
  )
}
