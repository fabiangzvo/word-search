'use client'

import { forwardRef } from 'react'
import { useControlledState } from '@react-stately/utils'
import { Check } from 'lucide-react'
import { twMerge } from 'tailwind-merge'

import type { StepperProps } from './types'

const Stepper = forwardRef<HTMLButtonElement, StepperProps>(
  (
    {
      steps = [],
      defaultStep = 0,
      onStepChange,
      currentStep: currentStepProp,
      hideProgressBars = false,
      stepClassName,
      className,
    },
    ref
  ) => {
    const [currentStep, setCurrentStep] = useControlledState(
      currentStepProp,
      defaultStep,
      onStepChange
    )

    return (
      <nav aria-label="Pasos" className="mx-auto w-full max-w-[616px]">
        <ol
          className={twMerge(
            'm-0 grid list-none grid-cols-3 p-0 pb-10 pt-7',
            className
          )}
        >
          {steps.map((step, stepIdx) => {
            const status =
              currentStep === stepIdx
                ? 'active'
                : currentStep < stepIdx
                  ? 'inactive'
                  : 'complete'

            return (
              <li key={stepIdx} className="relative text-center">
                {stepIdx > 0 && !hideProgressBars && (
                  <span
                    aria-hidden="true"
                    className={twMerge(
                      'absolute right-[calc(50%+32px)] top-[21px] h-0.5 w-[calc(100%-64px)] transition-colors',
                      stepIdx <= currentStep ? 'bg-primary' : 'bg-divider'
                    )}
                  />
                )}
                <button
                  ref={stepIdx === 0 ? ref : undefined}
                  aria-current={status === 'active' ? 'step' : undefined}
                  className={twMerge(
                    'mx-auto flex flex-col items-center gap-2 rounded-xl bg-transparent outline-none focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-focus',
                    onStepChange ? 'cursor-pointer' : 'cursor-default',
                    stepClassName
                  )}
                  type="button"
                  onClick={() => onStepChange && setCurrentStep(stepIdx)}
                >
                  <span
                    className={twMerge(
                      'grid h-11 w-11 place-items-center rounded-full border-2 text-lg font-extrabold transition-colors',
                      status === 'active' &&
                        'border-pastel-yellow bg-pastel-yellow text-ink',
                      status === 'complete' &&
                        'border-pastel-mint bg-pastel-mint text-ink',
                      status === 'inactive' &&
                        'border-divider bg-transparent text-default-600'
                    )}
                  >
                    {status === 'complete' ? (
                      <Check aria-hidden="true" size={20} strokeWidth={2.5} />
                    ) : (
                      stepIdx + 1
                    )}
                  </span>
                  <span
                    className={twMerge(
                      'text-sm leading-[1.3]',
                      status === 'active'
                        ? 'font-bold text-foreground'
                        : 'text-default-600'
                    )}
                  >
                    {step.title}
                  </span>
                </button>
              </li>
            )
          })}
        </ol>
      </nav>
    )
  }
)

Stepper.displayName = 'Stepper'

export default Stepper
