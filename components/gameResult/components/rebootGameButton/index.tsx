'use client'

import { type JSX, useCallback, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useSession } from 'next-auth/react'
import { Button } from '@heroui/button'
import { toast } from 'react-toastify'
import { twMerge } from 'tailwind-merge'

import { type IGameClient } from '@/types/game'

import { type RebootGameProps } from './types'

function RebootGameButton({
  puzzleId,
  className,
  size,
  variant,
}: RebootGameProps): JSX.Element {
  const router = useRouter()
  const session = useSession()
  const [isLoading, setIsLoading] = useState(false)

  const handlePlayAgain = useCallback(async () => {
    if (session.status === 'unauthenticated') {
      router.push('/login')

      return
    }

    setIsLoading(true)
    try {
      const response = await fetch('/api/game', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          puzzle: puzzleId,
          owner: session.data?.user.id ?? '',
        }),
      })

      if (!response.ok && response.status !== 201) {
        throw new Error("Couldn't create game")
      }

      const game: IGameClient = await response.json()

      router.push(`/puzzle/${game._id}`)
    } catch (error) {
      console.error(error)
      toast('No se ha podido crear la nueva partida.', {
        type: 'error',
        position: 'top-right',
      })
      setIsLoading(false)
    }
  }, [puzzleId, router, session.data?.user.id, session.status])

  return (
    <Button
      className={twMerge('h-[50px] px-7 text-base font-bold', className)}
      color="primary"
      isLoading={isLoading}
      radius="md"
      size={size}
      variant={variant}
      onPress={handlePlayAgain}
    >
      Jugar otra vez
    </Button>
  )
}

export default RebootGameButton
