import { JSX } from 'react'

import { StepListProps } from './types'
import StepItem from '../stepItem'

function StepList({ steps }: StepListProps): JSX.Element {
  return (
    <ol className="mt-8 grid grid-cols-[repeat(auto-fit,minmax(135px,1fr))] gap-x-[18px] gap-y-[26px]">
      {steps.map((step) => (
        <StepItem key={step.step} {...step} />
      ))}
    </ol>
  )
}

export default StepList
