'use client'

import { type JSX } from 'react'
import { Accordion, AccordionItem } from '@heroui/accordion'
import { Plus } from 'lucide-react'
import clsx from 'clsx'

import HomeSection from '@components/home/components/homeSection'
import { SECTION_IDS } from '@components/home/constants'
import { sectionTitle } from '@components/primitives'

import type { FaqProps } from './types'

export default function Faq({ title, items }: FaqProps): JSX.Element {
  return (
    <HomeSection id={SECTION_IDS.faq}>
      <h2 className={sectionTitle({ class: 'mb-3' })}>{title}</h2>
      <Accordion
        className="px-0"
        defaultExpandedKeys={['0']}
        itemClasses={{
          base: 'border-b border-divider',
          trigger: 'py-[17px]',
          title: 'text-[19px] font-bold',
          indicator: '!rotate-0',
          content: 'max-w-[36em] pb-5 pr-10 text-default-600',
        }}
        selectionMode="multiple"
        showDivider={false}
        variant="light"
      >
        {items.map(({ question, answer }, index) => (
          <AccordionItem
            key={String(index)}
            aria-label={question}
            indicator={({ isOpen }) => (
              <Plus
                aria-hidden="true"
                className={clsx(
                  'text-primary transition-transform duration-200',
                  isOpen && 'rotate-45'
                )}
                size={22}
              />
            )}
            title={question}
          >
            {answer}
          </AccordionItem>
        ))}
      </Accordion>
    </HomeSection>
  )
}
