'use client'

import { type JSX, useCallback, useEffect, useRef, useState } from 'react'
import { Input } from '@heroui/react'
import { Search } from 'lucide-react'
import { toast } from 'react-toastify'
import { twMerge } from 'tailwind-merge'

import { type IUserSearchResult } from '@/types/invitation'

interface InvitePlayersProps {
  gameId: string
  joinedUserIds: Set<string>
  invitedUsers: IUserSearchResult[]
  onInvited: (user: IUserSearchResult) => void
}

const DEBOUNCE_MS = 250

function InvitePlayers({
  gameId,
  joinedUserIds,
  invitedUsers,
  onInvited,
}: InvitePlayersProps): JSX.Element {
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<IUserSearchResult[]>([])
  const [isOpen, setIsOpen] = useState(false)
  const [isSearching, setIsSearching] = useState(false)
  const [activeIndex, setActiveIndex] = useState(0)
  const [invitingId, setInvitingId] = useState<string | null>(null)
  const comboRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  const invitedIds = new Set(invitedUsers.map((user) => user._id))

  useEffect(() => {
    const trimmed = query.replace(/^@/, '').trim()

    if (trimmed.length < 2) {
      setResults([])
      setIsSearching(false)

      return
    }

    const controller = new AbortController()
    const timer = setTimeout(async () => {
      setIsSearching(true)
      try {
        const params = new URLSearchParams({ q: trimmed })
        const response = await fetch(`/api/users/search?${params.toString()}`, {
          signal: controller.signal,
        })

        if (!response.ok) return

        const users: IUserSearchResult[] = await response.json()

        setResults(users)
        setActiveIndex(0)
      } catch (error) {
        if ((error as Error).name !== 'AbortError') {
          console.error(error)
        }
      } finally {
        setIsSearching(false)
      }
    }, DEBOUNCE_MS)

    return () => {
      clearTimeout(timer)
      controller.abort()
    }
  }, [query])

  useEffect(() => {
    const handlePointerDown = (event: PointerEvent) => {
      if (isOpen && !comboRef.current?.contains(event.target as Node)) {
        setIsOpen(false)
      }
    }

    document.addEventListener('pointerdown', handlePointerDown)

    return () => document.removeEventListener('pointerdown', handlePointerDown)
  }, [isOpen])

  const getUserStatus = useCallback(
    (userId: string): 'in' | 'wait' | '' => {
      if (joinedUserIds.has(userId)) return 'in'
      if (invitedIds.has(userId)) return 'wait'

      return ''
    },
    [joinedUserIds, invitedIds]
  )

  const handleInvite = useCallback(
    async (user: IUserSearchResult) => {
      if (!user || getUserStatus(user._id) || invitingId) return

      setInvitingId(user._id)
      try {
        const response = await fetch('/api/invitations', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ gameId, toUserId: user._id }),
        })

        if (!response.ok) {
          const data = await response.json().catch(() => null)

          if (response.status === 409) {
            onInvited(user)
            toast.info(`@${user.username} ya tiene una invitación pendiente`)
            setQuery('')
            setIsOpen(false)

            return
          }

          throw new Error(data?.error ?? 'No se pudo enviar la invitación')
        }

        onInvited(user)
        setQuery('')
        setIsOpen(false)
        inputRef.current?.focus({ preventScroll: true })
        toast.success(`Invitación enviada a @${user.username}`)
      } catch (error) {
        toast.error(
          error instanceof Error
            ? error.message
            : 'No se pudo enviar la invitación'
        )
      } finally {
        setInvitingId(null)
      }
    },
    [gameId, getUserStatus, invitingId, onInvited]
  )

  const trimmedQuery = query.replace(/^@/, '').trim()
  const showDropdown = isOpen && trimmedQuery.length >= 2

  return (
    <div className="mt-6 text-left">
      <h3 className="text-[20px] font-bold leading-[1.2] tracking-[-0.01em] text-foreground">
        <label htmlFor="invite-player-search">Invitar por usuario</label>
      </h3>
      <div ref={comboRef} className="relative mt-3">
        <Input
          ref={inputRef}
          isClearable
          aria-autocomplete="list"
          aria-controls="invite-player-listbox"
          aria-expanded={showDropdown}
          autoComplete="off"
          classNames={{
            inputWrapper:
              'h-[46px] min-h-[46px] rounded-[14px] border-2 border-divider bg-content1 px-3 shadow-none transition-colors data-[hover=true]:border-default-300 group-data-[focus=true]:border-primary',
            input:
              'text-base font-medium text-foreground placeholder:text-default-500',
            clearButton: 'text-default-500',
          }}
          id="invite-player-search"
          placeholder="Nombre o @usuario"
          role="combobox"
          startContent={
            <Search
              aria-hidden="true"
              className="flex-shrink-0 text-default-500"
              size={20}
            />
          }
          value={query}
          variant="bordered"
          onClear={() => {
            setQuery('')
            setResults([])
            inputRef.current?.focus()
          }}
          onFocus={() => setIsOpen(true)}
          onKeyDown={(event) => {
            if (event.key === 'Escape') {
              setIsOpen(false)
            } else if (
              (event.key === 'ArrowDown' || event.key === 'ArrowUp') &&
              results.length > 0
            ) {
              event.preventDefault()
              if (!isOpen) {
                setIsOpen(true)

                return
              }
              const delta = event.key === 'ArrowDown' ? 1 : -1

              setActiveIndex(
                (prev) => (prev + delta + results.length) % results.length
              )
            } else if (event.key === 'Enter' && showDropdown) {
              event.preventDefault()
              const target = results[activeIndex]

              if (target) handleInvite(target)
            }
          }}
          onValueChange={(value) => {
            setQuery(value)
            setIsOpen(true)
            setActiveIndex(0)
          }}
        />

        {showDropdown && (
          <div className="absolute left-0 right-0 top-[calc(100%+6px)] z-50 rounded-2xl border border-divider bg-content1 p-1.5 shadow-[0_12px_28px_rgba(27,26,46,0.18)]">
            {isSearching && (
              <p className="p-2.5 text-sm text-default-500">Buscando...</p>
            )}
            {!isSearching && results.length === 0 && (
              <p aria-live="polite" className="p-2.5 text-sm text-default-500">
                No encontramos a nadie con ese nombre. Prueba con su @usuario.
              </p>
            )}
            {!isSearching && results.length > 0 && (
              <div
                aria-label="Usuarios"
                id="invite-player-listbox"
                role="listbox"
              >
                {results.map((user, index) => {
                  const status = getUserStatus(user._id)
                  const isActive = index === activeIndex
                  const isInviting = invitingId === user._id

                  return (
                    <div
                      key={user._id}
                      aria-disabled={Boolean(status)}
                      aria-selected={isActive}
                      className={twMerge(
                        'flex min-h-[56px] items-center justify-between gap-3 rounded-[11px] px-2.5 py-2 transition-colors',
                        status ? 'cursor-default' : 'cursor-pointer',
                        isActive && 'bg-primary-50 dark:bg-primary/15'
                      )}
                      id={`invite-option-${index}`}
                      role="option"
                      onClick={() => handleInvite(user)}
                      onMouseDown={(event) => event.preventDefault()}
                      onMouseMove={() => {
                        if (activeIndex !== index) setActiveIndex(index)
                      }}
                    >
                      <div className="min-w-0">
                        <p className="truncate text-base font-bold leading-snug text-foreground">
                          {user.name}
                        </p>
                        <p className="truncate text-[13px] text-default-500">
                          @{user.username}
                        </p>
                      </div>
                      {status === 'in' ? (
                        <span className="whitespace-nowrap rounded-lg bg-pastel-mint px-2.5 py-1 text-sm font-bold text-[#0B4A2C]">
                          En la sala
                        </span>
                      ) : status === 'wait' ? (
                        <span className="whitespace-nowrap text-sm font-medium text-default-500">
                          Invitación enviada
                        </span>
                      ) : (
                        <span className="whitespace-nowrap rounded-[10px] bg-primary-100 px-3.5 py-[7px] text-sm font-bold text-primary-700 dark:bg-primary/20 dark:text-primary-300">
                          {isInviting ? 'Enviando...' : 'Invitar'}
                        </span>
                      )}
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}

export default InvitePlayers
