'use client'

import { type JSX, useCallback, useMemo, useState } from 'react'
import { Modal, ModalBody, ModalContent } from '@heroui/modal'
import { Button } from '@heroui/button'
import { Chip } from '@heroui/chip'
import { twMerge } from 'tailwind-merge'

import SegmentedControl from '@components/segmentedControl'
import { getWordColor } from '@components/wordSearchBoard/constants'
import { type GameMode, GameModeEnum } from '@/types/game'
import { type IUserSearchResult } from '@/types/invitation'

import InvitePlayers from './components/invitePlayers'
import { type WaitingRoomProps } from './types'

const MAX_PLAYERS = 8

const GAME_MODE_OPTIONS = (Object.keys(GameModeEnum) as GameMode[]).map(
  (value) => ({
    value,
    label: GameModeEnum[value],
  })
)

const GAME_MODE_DESCRIPTION: Record<GameMode, string> = {
  word: 'Se muestra la palabra exacta para buscarla en el tablero.',
  clue: 'Se muestra la pregunta; descubre la respuesta y encuéntrala.',
}

interface SeatItem {
  id: string
  name: string
  status: 'in' | 'wait'
  label: string
  colorIndex?: number
}

function WaitingRoomModal(props: WaitingRoomProps): JSX.Element {
  const {
    gameId,
    puzzleTitle,
    mode,
    isUpdatingMode = false,
    onModeChange,
    currentUserId,
    colorIndexByUser,
    isOpen,
    onStartGame,
    users,
    showStartButton,
  } = props

  const [invitedUsers, setInvitedUsers] = useState<IUserSearchResult[]>([])

  const joinedUserIds = useMemo(
    () => new Set(users.map((entry) => entry.user?._id).filter(Boolean)),
    [users]
  )

  const handleInvited = useCallback((user: IUserSearchResult) => {
    setInvitedUsers((prev) =>
      prev.some((item) => item._id === user._id) ? prev : [...prev, user]
    )
  }, [])

  const seats = useMemo<Array<SeatItem | null>>(() => {
    const joinedSeats: SeatItem[] = users
      .filter((entry) => entry.user?._id)
      .map((entry, index) => {
        const isMe = Boolean(currentUserId && entry.user._id === currentUserId)

        return {
          id: entry.user._id,
          name: entry.user.name,
          status: 'in',
          label: isMe ? 'Tú' : 'En línea',
          colorIndex: colorIndexByUser.get(entry.user._id) ?? index,
        }
      })

    const waitingSeats: SeatItem[] = invitedUsers
      .filter((user) => !joinedUserIds.has(user._id))
      .map((user) => ({
        id: `wait-${user._id}`,
        name: user.name,
        status: 'wait',
        label: 'Invitado',
      }))

    const occupied = [...joinedSeats, ...waitingSeats].slice(0, MAX_PLAYERS)

    return Array.from({ length: MAX_PLAYERS }, (_, i) => occupied[i] ?? null)
  }, [users, currentUserId, colorIndexByUser, invitedUsers, joinedUserIds])

  const joinedCount = users.length
  const footerMessage = showStartButton
    ? joinedCount <= 1
      ? 'Puedes empezar ya o esperar a que se unan.'
      : `${joinedCount} jugadores listos para empezar.`
    : 'Esperando a que el creador inicie la partida.'

  return (
    <Modal
      hideCloseButton
      backdrop="blur"
      classNames={{
        base: 'mx-4 max-w-[500px] rounded-[24px] bg-content1 shadow-2xl',
        body: 'p-7 max-sm:p-5',
      }}
      isDismissable={false}
      isKeyboardDismissDisabled={true}
      isOpen={isOpen}
    >
      <ModalContent>
        <ModalBody className="gap-0">
          <div className="min-w-0">
            <h2 className="text-[32px] font-extrabold leading-[1.1] tracking-[-0.02em] text-foreground max-sm:text-[28px]">
              Sala de espera
            </h2>
            <p className="mt-1.5 truncate text-[15px] text-default-600">
              {puzzleTitle}
            </p>
          </div>

          {showStartButton ? (
            <>
              <div className="mt-6 text-left">
                <h3 className="mb-2 text-[20px] font-bold leading-[1.2] tracking-[-0.01em] text-foreground">
                  Modo de juego
                </h3>
                <SegmentedControl
                  hideLabel
                  label="Modo de juego"
                  options={GAME_MODE_OPTIONS}
                  size="sm"
                  value={mode}
                  onChange={onModeChange}
                />
                <p className="mt-2 text-xs text-default-500">
                  {GAME_MODE_DESCRIPTION[mode]}
                </p>
              </div>
              <InvitePlayers
                gameId={gameId}
                invitedUsers={invitedUsers}
                joinedUserIds={joinedUserIds}
                onInvited={handleInvited}
              />
              <hr className="my-6 border-0 border-t border-divider" />
            </>
          ) : (
            <div className="mt-4 flex items-center gap-2">
              <Chip
                classNames={{
                  base: 'h-7 rounded-[10px] bg-primary-100 px-2.5 text-primary-700 dark:bg-primary/20 dark:text-primary-300',
                  content: 'px-0 text-[13px] font-semibold',
                }}
                size="sm"
                variant="flat"
              >
                Modo: {GameModeEnum[mode]}
              </Chip>
              <span className="text-xs text-default-500">
                {GAME_MODE_DESCRIPTION[mode]}
              </span>
            </div>
          )}

          <div
            className={twMerge(
              'flex items-center justify-between gap-3',
              !showStartButton && 'mt-6'
            )}
          >
            <h3 className="text-[20px] font-bold leading-[1.2] tracking-[-0.01em] text-foreground">
              Jugadores
            </h3>
            <span className="text-[15px] font-medium text-default-500">
              {joinedCount} de {MAX_PLAYERS}
            </span>
          </div>

          <ul className="m-0 mt-4 grid list-none grid-cols-4 gap-x-2 gap-y-4 p-0">
            {seats.map((seat, index) => {
              if (!seat) {
                return (
                  <li key={`free-${index}`} className="min-w-0 text-center">
                    <div
                      aria-hidden="true"
                      className="mx-auto mb-1.5 h-14 w-14 rounded-full border-2 border-dashed border-divider"
                    />
                    <div className="text-[13px] text-default-500">Libre</div>
                  </li>
                )
              }

              const initial = (seat.name?.at(0) || '?').toUpperCase()

              return (
                <li key={seat.id} className="min-w-0 text-center">
                  <div
                    aria-hidden="true"
                    className={twMerge(
                      'mx-auto mb-1.5 grid h-14 w-14 place-items-center rounded-full text-[22px] font-bold',
                      seat.status === 'in'
                        ? twMerge(
                            'text-ink',
                            getWordColor(seat.colorIndex ?? index).bg
                          )
                        : 'border-2 border-dashed border-default-500 text-default-500'
                    )}
                  >
                    {initial}
                  </div>
                  <div
                    className="truncate text-sm font-bold text-foreground"
                    title={seat.name}
                  >
                    {seat.name}
                  </div>
                  <div className="text-[13px] text-default-500">
                    {seat.label}
                  </div>
                </li>
              )
            })}
          </ul>

          {showStartButton && (
            <Button
              className="mt-6 h-[52px] w-full rounded-[14px] text-[17px] font-bold"
              color="primary"
              isDisabled={isUpdatingMode}
              onPress={onStartGame}
            >
              Comenzar partida
            </Button>
          )}

          <p
            aria-atomic="true"
            aria-live="polite"
            className={twMerge(
              'text-center text-sm text-default-500',
              showStartButton ? 'mt-2.5' : 'mt-6'
            )}
          >
            {footerMessage}
          </p>
        </ModalBody>
      </ModalContent>
    </Modal>
  )
}

export default WaitingRoomModal
