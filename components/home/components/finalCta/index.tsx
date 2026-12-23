'use client'

import { type JSX } from 'react'
import { Button } from '@heroui/button'
import { Link } from '@heroui/link'

import { usePlayground } from '@components/home/components/playgroundProvider'
import { SECTION_IDS } from '@components/home/constants'
import { sectionTitle } from '@components/primitives'
import { scrollToId } from '@utils/dom'

import type { FinalCtaProps } from './types'

export default function FinalCta(props: FinalCtaProps): JSX.Element {
  const { title, description, signUpAction, replayLabel } = props
  const { shuffle } = usePlayground()

  const replay = (): void => {
    shuffle()
    scrollToId(SECTION_IDS.playground)
  }

  return (
    // Full-bleed band: breaks out of the centered page container.
    <section className="relative left-1/2 w-screen -translate-x-1/2 bg-primary px-6 py-16 text-center text-white">
      <h2
        className={sectionTitle({
          class: 'mb-3 text-[clamp(2.25rem,8vw,3.6rem)] text-white',
        })}
      >
        {title}
      </h2>
      <p className="mb-[26px] text-[19px]">{description}</p>
      <div className="flex flex-wrap justify-center gap-2.5">
        <Button
          as={Link}
          className="bg-white font-bold text-ink hover:!bg-pastel-yellow"
          href={signUpAction.href}
          radius="lg"
          size="lg"
        >
          {signUpAction.label}
        </Button>
        <Button
          className="bg-primary-600 font-bold text-white hover:!bg-primary-700"
          radius="lg"
          size="lg"
          onPress={replay}
        >
          {replayLabel}
        </Button>
      </div>
    </section>
  )
}
