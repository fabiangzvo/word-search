'use client'

import { useId, type JSX } from 'react'
import { Button } from '@heroui/button'
import { Minus, Plus } from 'lucide-react'
import { twMerge } from 'tailwind-merge'

import type { NumberStepperProps } from './types'

export default function NumberStepper(props: NumberStepperProps): JSX.Element {
  const {
    label,
    value,
    min,
    max,
    helperText,
    errorMessage,
    isDisabled = false,
    decreaseLabel,
    increaseLabel,
    onChange,
  } = props

  const inputId = useId()
  const errorId = useId()
  const helperId = useId()

  const safeValue = Number.isFinite(value) ? value : min

  const stepBy = (delta: number): void => {
    const next = Math.min(max, Math.max(min, Math.round(safeValue) + delta))

    onChange(next)
  }

  return (
    <div className="min-w-0">
      <label
        className="mb-2 block w-full text-center text-base font-bold text-foreground"
        htmlFor={inputId}
      >
        {label}
      </label>
      <div
        className={twMerge(
          'grid grid-cols-[44px_minmax(0,1fr)_44px] items-center rounded-[14px] border-2 bg-content1 p-[3px] transition-colors',
          errorMessage
            ? 'border-danger'
            : 'border-divider focus-within:border-primary',
          isDisabled && 'opacity-60'
        )}
      >
        <Button
          isIconOnly
          aria-label={decreaseLabel}
          className="h-11 w-11 rounded-[10px] text-default-600 data-[hover=true]:bg-primary-100 data-[hover=true]:text-primary-700 dark:data-[hover=true]:bg-primary/20 dark:data-[hover=true]:text-primary-300"
          isDisabled={isDisabled || safeValue <= min}
          radius="md"
          variant="light"
          onPress={() => stepBy(-1)}
        >
          <Minus aria-hidden="true" size={18} />
        </Button>
        <input
          aria-describedby={[helperText ? helperId : '', errorId]
            .filter(Boolean)
            .join(' ')}
          aria-invalid={Boolean(errorMessage)}
          className="h-11 w-full rounded-lg border-0 bg-transparent p-0 text-center text-2xl font-extrabold tracking-[-0.02em] text-foreground outline-none focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-focus [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
          disabled={isDisabled}
          id={inputId}
          max={max}
          min={min}
          step={1}
          type="number"
          value={Number.isFinite(value) ? value : ''}
          onChange={(event) => {
            const parsed = event.target.valueAsNumber

            onChange(parsed)
          }}
        />
        <Button
          isIconOnly
          aria-label={increaseLabel}
          className="h-11 w-11 rounded-[10px] text-default-600 data-[hover=true]:bg-primary-100 data-[hover=true]:text-primary-700 dark:data-[hover=true]:bg-primary/20 dark:data-[hover=true]:text-primary-300"
          isDisabled={isDisabled || safeValue >= max}
          radius="md"
          variant="light"
          onPress={() => stepBy(1)}
        >
          <Plus aria-hidden="true" size={18} />
        </Button>
      </div>
      {errorMessage && (
        <p
          aria-live="polite"
          className="mt-1.5 text-[13px] font-semibold text-danger"
          id={errorId}
        >
          {errorMessage}
        </p>
      )}
      {helperText && (
        <p className="mt-2 text-sm text-default-600" id={helperId}>
          {helperText}
        </p>
      )}
    </div>
  )
}
