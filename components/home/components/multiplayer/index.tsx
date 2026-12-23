import { type JSX } from 'react'
import { Button } from '@heroui/button'
import { Link } from '@heroui/link'
import { twMerge } from 'tailwind-merge'

import HomeSection from '@components/home/components/homeSection'
import { ACCENT_BACKGROUNDS, SECTION_IDS } from '@components/home/constants'
import { lead, sectionTitle } from '@components/primitives'

import type { MultiplayerProps } from './types'

export default function Multiplayer(props: MultiplayerProps): JSX.Element {
  const { title, description, action, ranking, rankingNote } = props

  return (
    <HomeSection id={SECTION_IDS.multiplayer}>
      <div className="flex flex-wrap items-center gap-x-11 gap-y-8">
        <div className="min-w-0 flex-[1_1_250px]">
          <h2 className={sectionTitle({ class: 'mb-3' })}>{title}</h2>
          <p className={lead({ class: 'mb-[22px] max-w-[32em]' })}>
            {description}
          </p>
          <Button
            as={Link}
            className="font-bold"
            color="primary"
            href={action.href}
            radius="lg"
            size="lg"
          >
            {action.label}
          </Button>
        </div>
        <div className="min-w-0 flex-[1_1_250px]">
          <ol className="grid gap-2">
            {ranking.map(({ name, score, percent }, i) => (
              <li
                key={name}
                className={twMerge(
                  'flex justify-between rounded-[14px] px-4 py-[11px] font-bold text-ink',
                  ACCENT_BACKGROUNDS[i % ACCENT_BACKGROUNDS.length]
                )}
                style={{ width: `${percent}%` }}
              >
                <span>{name}</span>
                <span>{score}</span>
              </li>
            ))}
          </ol>
          <p className="mt-2.5 text-[15px] text-default-600">{rankingNote}</p>
        </div>
      </div>
    </HomeSection>
  )
}
