'use client'

import { type JSX } from 'react'
import { Button } from '@heroui/button'

import HomeSection from '@components/home/components/homeSection'
import { usePlayground } from '@components/home/components/playgroundProvider'
import { lead, sectionTitle } from '@components/primitives'
import { LEVEL_PREVIEWS, SECTION_IDS } from '@components/home/constants'
import { DifficultEnum } from '@/types/puzzle'
import { scrollToId } from '@utils/dom'

import LevelPreview from './components/levelPreview'
import type { LevelShowcaseProps } from './types'

export default function LevelShowcase(props: LevelShowcaseProps): JSX.Element {
  const { title, description } = props
  const { setDifficulty } = usePlayground()

  return (
    <HomeSection id={SECTION_IDS.levels}>
      <h2 className={sectionTitle({ class: 'mb-3' })}>{title}</h2>
      <p className={lead({ class: 'max-w-[32em]' })}>{description}</p>
      <div className="mt-8 grid grid-cols-[repeat(auto-fit,minmax(170px,1fr))] gap-x-[26px] gap-y-8">
        {LEVEL_PREVIEWS.map(
          ({ difficulty, description: levelDescription, words }) => {
            const label = DifficultEnum[difficulty]

            return (
              <div key={difficulty}>
                <LevelPreview words={words} />
                <h3 className="mb-1 mt-3.5 text-[22px] font-bold leading-tight">
                  {label}
                </h3>
                <p className="mb-3.5 text-default-600">{levelDescription}</p>
                <Button
                  className="font-bold"
                  color="primary"
                  radius="lg"
                  size="lg"
                  variant="flat"
                  onPress={() => {
                    setDifficulty(difficulty)
                    scrollToId(SECTION_IDS.playground)
                  }}
                >
                  Jugar en {label.toLowerCase()}
                </Button>
              </div>
            )
          }
        )}
      </div>
    </HomeSection>
  )
}
