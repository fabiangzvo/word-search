import { type JSX } from 'react'
import { Button } from '@heroui/button'
import { Link } from '@heroui/link'

import { display, lead } from '@components/primitives'

import type { HeroProps } from './types'

export default function Hero(props: HeroProps): JSX.Element {
  const { title, description, primaryAction, secondaryAction } = props

  return (
    <header className="mx-auto max-w-[640px] px-5 pb-11 pt-8 text-center">
      <h1 className={display({ class: 'mb-[18px]' })}>{title}</h1>
      <p
        className={lead({
          size: 'lg',
          class: 'mx-auto mb-[26px] max-w-[29em]',
        })}
      >
        {description}
      </p>
      <div className="flex flex-wrap justify-center gap-2.5">
        <Button
          as={Link}
          className="font-bold"
          color="primary"
          href={primaryAction.href}
          radius="lg"
          size="lg"
        >
          {primaryAction.label}
        </Button>
        <Button
          as={Link}
          className="font-bold"
          color="primary"
          href={secondaryAction.href}
          radius="lg"
          size="lg"
          variant="flat"
        >
          {secondaryAction.label}
        </Button>
      </div>
    </header>
  )
}
