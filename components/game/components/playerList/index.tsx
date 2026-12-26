'use client'

import { type JSX } from 'react'
import { twMerge } from 'tailwind-merge'

import { getWordColor } from '@components/wordSearchBoard/constants'
import type { IUserActive } from '@/types/user'

interface PlayerListProps {
  users: IUserActive[]
  currentUserId?: string
  wordCounts: Map<string, number>
  colorIndexByUser: Map<string, number>
}

export default function PlayerList(props: PlayerListProps): JSX.Element {
  const { users, currentUserId, wordCounts, colorIndexByUser } = props

  return (
    <section className="w-full max-w-[620px] text-center">
      <h2 className="text-2xl font-extrabold leading-[1.1] tracking-[-0.03em] text-foreground">
        Jugadores
      </h2>
      <p className="mb-[18px] mt-1 text-sm text-default-600">
        {users.length} en línea
      </p>
      <ol className="m-0 flex list-none flex-wrap justify-center gap-x-6 gap-y-[22px] p-0">
        {users.map(({ user }, index) => {
          const userId = user._id
          const colorIndex = colorIndexByUser.get(userId) ?? index
          const color = getWordColor(colorIndex)
          const count = wordCounts.get(userId) ?? 0
          const isMe = userId === currentUserId
          const displayName = `${user.name ?? 'Jugador'}${isMe ? ' (tú)' : ''}`
          const initial = (user.name?.at(0) || '?').toUpperCase()

          return (
            <li
              key={userId}
              className="flex w-[116px] flex-col items-center leading-[1.3]"
            >
              <span
                aria-hidden="true"
                className={twMerge(
                  'mb-2 grid h-14 w-14 place-items-center rounded-full text-[21px] font-extrabold text-ink',
                  color.bg
                )}
              >
                {initial}
              </span>
              <b className="break-words font-bold text-foreground">
                {displayName}
              </b>
              <small className="text-sm text-default-600">
                {count} {count === 1 ? 'palabra' : 'palabras'}
              </small>
            </li>
          )
        })}
      </ol>
    </section>
  )
}
