'use client'

import { JSX, Key, useCallback, useState } from 'react'
import {
  Button,
  Dropdown,
  DropdownItem,
  DropdownMenu,
  DropdownTrigger,
  Modal,
  ModalBody,
  ModalContent,
  ModalFooter,
  ModalHeader,
  useDisclosure,
} from '@heroui/react'
import { Globe, Lock, MoreVertical, Pencil, Play, Trash2 } from 'lucide-react'
import { toast } from 'react-toastify'
import { useRouter } from 'next/navigation'
import { useSession } from 'next-auth/react'
import copy from 'copy-to-clipboard'

import { removePuzzle } from '@lib/queries/puzzle'
import { updateVisibility } from '@lib/actions/puzzle'
import { INotification } from '@/types/notification'
import { type IGameClient } from '@/types/game'

import type { ActionProps } from './types'

function Actions(props: ActionProps): JSX.Element {
  const {
    isPublic,
    puzzleId,
    title,
    refreshData,
    onVisibilityChange,
    onDeleted,
    hidePlay = false,
    placement = 'bottom-end',
    ariaLabel,
  } = props

  const router = useRouter()
  const session = useSession()
  const { isOpen, onOpen, onOpenChange, onClose } = useDisclosure()
  const [isDeleting, setIsDeleting] = useState(false)

  const handlePlay = useCallback(async () => {
    const notification: INotification = {
      message:
        'El enlace del juego se ha copiado al portapapeles. ¡Compártelo con tus amigos y empieza a jugar!',
      settings: { type: 'success', position: 'top-right' },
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
  }, [puzzleId, router, session])

  const handleDelete = useCallback(async () => {
    setIsDeleting(true)

    const notification: INotification = {
      message: 'Sopa de letras eliminada correctamente.',
      settings: { type: 'success' },
    }
    let removed = false

    try {
      const isRemoved = await removePuzzle(puzzleId)

      if (!isRemoved) {
        notification.message =
          'No se encontró la sopa de letras que estás tratando de eliminar.'
        notification.settings.type = 'warning'
      } else {
        removed = true
      }
    } catch (e) {
      console.error(e)

      notification.message =
        'Ha ocurrido un error y no se ha podido eliminar la sopa de letras.'
      notification.settings.type = 'error'
    } finally {
      setIsDeleting(false)
      onClose()
    }

    refreshData?.()
    router.refresh()

    toast(notification.message, notification.settings)

    if (removed) onDeleted?.()
  }, [puzzleId, refreshData, router, onClose, onDeleted])

  const handleVisibility = useCallback(async () => {
    const notification: INotification = {
      message: '',
      settings: { type: 'success' },
    }
    const nextValue = !isPublic

    try {
      const isUpdated = await updateVisibility(puzzleId, nextValue)

      if (!isUpdated) throw new Error('puzzle not updated')

      notification.message = `Se ha ${nextValue ? 'publicado' : 'despublicado'} la sopa de letras.`
      onVisibilityChange?.(nextValue)
    } catch (e) {
      console.error(e)

      notification.message = `No se ha podido ${nextValue ? 'publicar' : 'despublicar'} la sopa de letras.`
      notification.settings.type = 'error'
    }

    refreshData?.()
    router.refresh()

    toast(notification.message, notification.settings)
  }, [puzzleId, isPublic, refreshData, router, onVisibilityChange])

  const handleAction = useCallback(
    (key: Key) => {
      switch (key) {
        case 'play':
          void handlePlay()
          break
        case 'visibility':
          void handleVisibility()
          break
        case 'edit':
          router.push(`/puzzle/${puzzleId}/edit`)
          break
        case 'delete':
          onOpen()
          break
      }
    },
    [handlePlay, handleVisibility, onOpen, puzzleId, router]
  )

  return (
    <>
      <Dropdown placement={placement} radius="lg">
        <DropdownTrigger>
          <Button
            isIconOnly
            aria-label={ariaLabel ?? `Acciones de ${title}`}
            className="text-default-600 data-[hover=true]:bg-primary-100 data-[hover=true]:text-primary-700 data-[open=true]:bg-primary-100 data-[open=true]:text-primary-700 dark:data-[hover=true]:bg-primary/20 dark:data-[hover=true]:text-primary-300 dark:data-[open=true]:bg-primary/20 dark:data-[open=true]:text-primary-300"
            radius="md"
            variant="light"
          >
            <MoreVertical aria-hidden="true" size={20} />
          </Button>
        </DropdownTrigger>
        <DropdownMenu
          aria-label={ariaLabel ?? `Acciones de ${title}`}
          className="w-44"
          itemClasses={{
            base: 'rounded-[10px] h-10 gap-2.5 data-[hover=true]:bg-primary-100 data-[hover=true]:text-primary-700 dark:data-[hover=true]:bg-primary/20 dark:data-[hover=true]:text-primary-300',
          }}
          items={[
            ...(!hidePlay
              ? [
                  {
                    key: 'play',
                    label: 'Jugar',
                    icon: (
                      <Play
                        aria-hidden="true"
                        className="text-default-500"
                        size={18}
                      />
                    ),
                  },
                ]
              : []),
            {
              key: 'visibility',
              label: isPublic ? 'Despublicar' : 'Publicar',
              icon: isPublic ? (
                <Lock
                  aria-hidden="true"
                  className="text-default-500"
                  size={18}
                />
              ) : (
                <Globe
                  aria-hidden="true"
                  className="text-default-500"
                  size={18}
                />
              ),
            },
            {
              key: 'edit',
              label: 'Editar',
              icon: (
                <Pencil
                  aria-hidden="true"
                  className="text-default-500"
                  size={18}
                />
              ),
            },
            {
              key: 'delete',
              label: 'Eliminar',
              icon: <Trash2 aria-hidden="true" size={18} />,
              isDanger: true,
            },
          ]}
          onAction={handleAction}
        >
          {(item: {
            key: string
            label: string
            icon: JSX.Element
            isDanger?: boolean
          }) => (
            <DropdownItem
              key={item.key}
              className={
                item.isDanger
                  ? 'text-danger data-[hover=true]:bg-danger-50 data-[hover=true]:text-danger'
                  : undefined
              }
              color={item.isDanger ? 'danger' : 'default'}
              startContent={item.icon}
            >
              {item.label}
            </DropdownItem>
          )}
        </DropdownMenu>
      </Dropdown>

      <Modal backdrop="blur" isOpen={isOpen} onOpenChange={onOpenChange}>
        <ModalContent>
          {(onModalClose) => (
            <>
              <ModalHeader>{title}</ModalHeader>
              <ModalBody>
                <p>¿Eliminar «{title}»? No se puede deshacer.</p>
              </ModalBody>
              <ModalFooter>
                <Button
                  className="font-semibold"
                  color="primary"
                  isDisabled={isDeleting}
                  variant="flat"
                  onPress={onModalClose}
                >
                  Conservar
                </Button>
                <Button
                  className="font-semibold"
                  color="danger"
                  isLoading={isDeleting}
                  onPress={handleDelete}
                >
                  Eliminar
                </Button>
              </ModalFooter>
            </>
          )}
        </ModalContent>
      </Modal>
    </>
  )
}

export default Actions
