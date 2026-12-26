'use client'

import { JSX, useState } from 'react'
import { Button } from '@heroui/button'
import { rebootGame } from '@lib/actions/game'

import { RebootGameProps } from './types'

function RebootGameButton({ gameId }: RebootGameProps): JSX.Element {
  const [isLoading, setIsLoading] = useState(false)

  const handleReboot = async () => {
    setIsLoading(true)
    try {
      await rebootGame(gameId)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <Button
      className="h-[50px] px-7 text-base font-bold"
      color="primary"
      isLoading={isLoading}
      radius="md"
      onPress={handleReboot}
    >
      Jugar otra vez
    </Button>
  )
}

export default RebootGameButton
