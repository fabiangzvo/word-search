import { type JSX } from 'react'

import HomeSection from '@components/home/components/homeSection'
import { sectionTitle } from '@components/primitives'

import type { UseCasesProps } from './types'

export default function UseCases({ title, items }: UseCasesProps): JSX.Element {
  return (
    <HomeSection>
      <h2 className={sectionTitle({ class: 'mb-3' })}>{title}</h2>
      <div className="mt-[22px] grid grid-cols-[repeat(auto-fit,minmax(170px,1fr))] gap-x-[26px] gap-y-8">
        {items.map(({ title: itemTitle, description }) => (
          <div key={itemTitle}>
            <h3 className="mb-1 mt-3.5 text-[22px] font-bold leading-tight">
              {itemTitle}
            </h3>
            <p className="text-default-600">{description}</p>
          </div>
        ))}
      </div>
    </HomeSection>
  )
}
