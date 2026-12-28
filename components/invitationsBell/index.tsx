'use client'

import { type JSX, useCallback, useEffect, useState } from 'react'
import { usePathname, useRouter } from 'next/navigation'
import {
  Badge,
  Button,
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@heroui/react'
import { Bell, Check, X } from 'lucide-react'
import { toast } from 'react-toastify'

import { type IInvitationClient } from '@/types/invitation'

function InvitationsBell(): JSX.Element {
  const pathname = usePathname()
  const router = useRouter()
  const [isOpen, setIsOpen] = useState(false)
  const [invitations, setInvitations] = useState<IInvitationClient[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [respondingId, setRespondingId] = useState<string | null>(null)

  const fetchInvitations = useCallback(async () => {
    setIsLoading(true)
    try {
      const response = await fetch('/api/invitations', {
        cache: 'no-store',
      })

      if (!response.ok) return

      const data: IInvitationClient[] = await response.json()

      setInvitations(data)
    } catch (error) {
      console.error(error)
    } finally {
      setIsLoading(false)
    }
  }, [])

  // Fetch on every navigation across the app (no periodic polling).
  useEffect(() => {
    fetchInvitations()
  }, [pathname, fetchInvitations])

  const handleOpenChange = useCallback(
    (open: boolean) => {
      setIsOpen(open)
      if (open) fetchInvitations()
    },
    [fetchInvitations]
  )

  const handleRespond = useCallback(
    async (invitation: IInvitationClient, status: 'accepted' | 'declined') => {
      setRespondingId(invitation._id)
      try {
        const response = await fetch(`/api/invitations/${invitation._id}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ status }),
        })

        const data = await response.json().catch(() => null)

        if (!response.ok) {
          if (response.status === 410) {
            setInvitations((prev) =>
              prev.filter((item) => item._id !== invitation._id)
            )
          }

          throw new Error(data?.error ?? 'No se pudo procesar la invitación')
        }

        setInvitations((prev) =>
          prev.filter((item) => item._id !== invitation._id)
        )

        if (status === 'accepted') {
          setIsOpen(false)
          router.push(`/puzzle/${data.gameId}`)
        }
      } catch (error) {
        toast.error(
          error instanceof Error
            ? error.message
            : 'No se pudo procesar la invitación'
        )
      } finally {
        setRespondingId(null)
      }
    },
    [router]
  )

  const count = invitations.length

  return (
    <Popover
      isOpen={isOpen}
      placement="bottom-end"
      onOpenChange={handleOpenChange}
    >
      <PopoverTrigger>
        <Button
          isIconOnly
          aria-label={
            count > 0
              ? `Invitaciones pendientes (${count})`
              : 'Invitaciones pendientes'
          }
          className="text-default-600"
          radius="full"
          size="sm"
          variant="light"
        >
          <Badge
            color="primary"
            content={count > 0 ? count : undefined}
            isInvisible={count === 0}
            shape="circle"
            size="sm"
          >
            <Bell aria-hidden="true" size={20} />
          </Badge>
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-[320px] p-0">
        <div className="w-full">
          <div className="border-b border-divider px-4 py-3">
            <p className="text-sm font-bold text-foreground">Invitaciones</p>
          </div>
          <div className="max-h-[340px] space-y-2 overflow-y-auto p-3">
            {isLoading && count === 0 && (
              <p className="py-4 text-center text-xs text-default-500">
                Cargando...
              </p>
            )}
            {!isLoading && count === 0 && (
              <p className="py-4 text-center text-sm text-default-500">
                No tienes invitaciones pendientes.
              </p>
            )}
            {invitations.map((invitation) => {
              const isBusy = respondingId === invitation._id

              return (
                <div
                  key={invitation._id}
                  className="rounded-xl border border-divider bg-content2 p-3"
                >
                  <p className="text-sm text-foreground">
                    <span className="font-bold">
                      @{invitation.fromUser.username}
                    </span>{' '}
                    te invitó a jugar
                  </p>
                  <p className="mt-0.5 truncate text-xs font-medium text-default-600">
                    {invitation.puzzleTitle}
                  </p>
                  <div className="mt-2.5 flex gap-2">
                    <Button
                      className="flex-1 font-bold"
                      color="primary"
                      isDisabled={isBusy}
                      isLoading={isBusy}
                      radius="md"
                      size="sm"
                      startContent={
                        !isBusy ? (
                          <Check aria-hidden="true" size={14} />
                        ) : undefined
                      }
                      onPress={() => handleRespond(invitation, 'accepted')}
                    >
                      Unirme
                    </Button>
                    <Button
                      className="font-semibold"
                      isDisabled={isBusy}
                      radius="md"
                      size="sm"
                      startContent={<X aria-hidden="true" size={14} />}
                      variant="flat"
                      onPress={() => handleRespond(invitation, 'declined')}
                    >
                      Rechazar
                    </Button>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </PopoverContent>
    </Popover>
  )
}

export default InvitationsBell
