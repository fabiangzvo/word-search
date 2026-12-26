'use client'

import { type JSX, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { Button, type ButtonProps } from '@heroui/react'
import { useSession } from 'next-auth/react'
import { toast } from 'react-toastify'
import copy from 'copy-to-clipboard'
import { twMerge } from 'tailwind-merge'

import { INotification } from '@/types/notification'
import { type IGameClient } from '@/types/game'

interface PlayButtonProps {
  puzzleId: string
  className?: string
  size?: ButtonProps['size']
  radius?: ButtonProps['radius']
}

function PlayButton({
  puzzleId,
  className,
  size = 'lg',
  radius = 'md',
}: PlayButtonProps): JSX.Element {
  const router = useRouter()
  const session = useSession()

  const handlePlay = useCallback(async () => {
    const notification: INotification = {
      message:
        'El enlace del juego se ha copiado al portapapeles. ¡Compártelo con tus amigos y empieza a jugar!',
      settings: {
        type: 'success',
        position: 'top-right',
      },
    }

    try {
      if (session.status === 'unauthenticated') return router.push('/login')

      const response = await fetch('/api/game', {
        method: 'POST',
        body: JSON.stringify({
          puzzle: puzzleId,
          owner: session.data?.user.id ?? '',
        }),
      })

      if (!response.ok && response.status !== 201)
        throw new Error("Couldn't create game")

      const game: IGameClient = await response.json()

      const isCopied = copy(`${window.location.origin}/puzzle/${game._id}`)

      if (!isCopied)
        notification.message =
          '¡Comparte la diversión! Copia esta URL y envíala a tus amigos para que se unan al juego.'

      toast(notification.message, notification.settings)
      router.push(`/puzzle/${game._id}`)

      return
    } catch (e) {
      console.error(e)

      notification.settings.type = 'error'
      notification.message = 'No se ha podido iniciar el juego.'
    }

    toast(notification.message, notification.settings)
  }, [router, session, puzzleId])

  return (
    <Button
      className={twMerge('h-[46px] px-7 text-[15px] font-bold', className)}
      color="primary"
      radius={radius}
      size={size}
      onPress={handlePlay}
    >
      Jugar
    </Button>
  )
}

export default PlayButton
