import { JSX } from 'react'
import { notFound } from 'next/navigation'
import NextLink from 'next/link'
import dayjs from 'dayjs'
import duration from 'dayjs/plugin/duration'
import { Clock, Crown, Grid3x3, HelpCircle, TrendingUp } from 'lucide-react'
import { twMerge } from 'tailwind-merge'

import mongooseConnect from '@lib/db'
import { getDetailGame } from '@lib/queries/game'
import { getSession } from '@lib/session'
import StatList from '@components/statList'
import RebootGameButton from '@components/gameResult/components/rebootGameButton'
import {
  WORD_COLORS,
  getWordColor,
} from '@components/wordSearchBoard/constants'
import { DifficultEnum } from '@/types/puzzle'

import { GameProps } from '../types'

dayjs.extend(duration)

function getColorIndexFromId(userId: string): number {
  let hash = 0

  for (let i = 0; i < userId.length; i += 1) {
    hash = (hash * 31 + userId.charCodeAt(i)) | 0
  }

  return Math.abs(hash) % WORD_COLORS.length
}

function getPlayerColorIndex(color: number, userId: string): number {
  const numericColor = Number(color)

  return Number.isFinite(numericColor)
    ? Math.abs(numericColor) % WORD_COLORS.length
    : getColorIndexFromId(userId)
}

async function Results({ params }: GameProps): Promise<JSX.Element> {
  const { gameId } = await params
  const session = await getSession()

  await mongooseConnect()
  const game = await getDetailGame(gameId)

  if (!game) notFound()

  const currentUserId = session?.user?.id
  const cols =
    game.matrix?.[0]?.length ||
    game.puzzle.cols ||
    game.puzzle.matrix?.length ||
    0
  const totalQuestions = game.puzzle.questions.length
  const elapsed = dayjs.duration(
    Math.max(0, dayjs(game.finishedAt).diff(game.startedAt))
  )
  const totalMinutes = Math.floor(elapsed.asMinutes())
  const timeFormatted = `${String(totalMinutes).padStart(2, '0')}:${String(elapsed.seconds()).padStart(2, '0')}`

  const countByUser = game.responses.reduce<Record<string, number>>(
    (acc, item) => {
      acc[item.user] = (acc[item.user] || 0) + 1

      return acc
    },
    {}
  )

  const hintsByUser = (game.hints ?? []).reduce<Record<string, number>>(
    (acc, item) => {
      acc[item.user] = (acc[item.user] || 0) + 1

      return acc
    },
    {}
  )

  const showHintsUsed = game.mode === 'clue'

  const leaderboard = [...game.users]
    .map(({ user, color }) => ({
      user,
      colorIndex: getPlayerColorIndex(color, user._id),
      count: countByUser[user._id] || 0,
      hintsUsed: hintsByUser[user._id] || 0,
    }))
    .sort((a, b) => b.count - a.count)

  const winner = leaderboard[0]
  const currentPlayer = leaderboard.find(
    (player) => player.user._id === currentUserId
  )
  const isMeWinner = Boolean(
    currentUserId && winner?.user._id === currentUserId
  )
  const winnerFirstName = winner?.user.name?.split(' ')[0] ?? 'Alguien'

  const distributionLabel = `Reparto de las ${totalQuestions} palabras: ${leaderboard
    .map((p) => `${p.count} de ${p.user.name}`)
    .join(', ')}`

  return (
    <div className="mx-auto w-full max-w-[1100px] pb-11 pt-4 text-center">
      <div className="mb-[22px] text-center">
        <h1 className="text-balance break-words text-[28px] font-extrabold leading-[1.1] tracking-[-0.03em] text-foreground max-sm:text-[23px]">
          {game.puzzle.title}
        </h1>
        {game.puzzle.description && (
          <p className="mx-auto mt-2 max-w-2xl text-balance text-[15px] leading-relaxed text-default-600">
            {game.puzzle.description}
          </p>
        )}
      </div>

      <StatList
        className="grid grid-cols-4 justify-between gap-x-4 gap-y-[18px] border-b border-divider pb-7 text-left max-sm:grid-cols-2"
        list={[
          {
            label: 'Tiempo',
            value: timeFormatted,
            icon: <Clock aria-hidden="true" size={21} />,
            iconBg: 'bg-pastel-sky',
          },
          {
            label: 'Palabras',
            value: totalQuestions,
            icon: <HelpCircle aria-hidden="true" size={21} />,
            iconBg: 'bg-pastel-mint',
          },
          {
            label: 'Nivel',
            value:
              DifficultEnum[game.puzzle.difficult] ?? game.puzzle.difficult,
            icon: <TrendingUp aria-hidden="true" size={21} />,
            iconBg: 'bg-pastel-yellow',
          },
          {
            label: 'Tamaño',
            value: `${cols} × ${cols}`,
            icon: <Grid3x3 aria-hidden="true" size={21} />,
            iconBg: 'bg-pastel-pink',
          },
        ]}
      />

      {winner && (
        <div
          aria-atomic="true"
          aria-live="polite"
          className="flex flex-col items-center pt-8"
        >
          <Crown
            aria-hidden="true"
            className="mb-1.5 text-foreground"
            size={34}
          />
          <span
            aria-hidden="true"
            className={twMerge(
              'grid h-[104px] w-[104px] place-items-center rounded-full text-[42px] font-extrabold text-ink',
              getWordColor(winner.colorIndex).bg
            )}
          >
            {(winner.user.name?.at(0) || '?').toUpperCase()}
          </span>
          <strong className="mt-4 text-balance text-[clamp(2.5rem,9vw,4rem)] font-extrabold leading-[1.05] tracking-[-0.045em] text-foreground">
            {isMeWinner ? '¡Ganaste!' : `Ganó ${winnerFirstName}`}
          </strong>
          <p className="mt-2 text-[17px] text-default-600">
            {currentPlayer
              ? `Encontraste ${currentPlayer.count} de ${totalQuestions} palabras`
              : `Encontró ${winner.count} de ${totalQuestions} palabras`}
          </p>
        </div>
      )}

      {totalQuestions > 0 && (
        <div
          aria-label={distributionLabel}
          className="mx-auto mb-[26px] mt-6 flex max-w-[460px] gap-[5px]"
          role="img"
        >
          {leaderboard.flatMap((player) =>
            Array.from({ length: player.count }, (_, idx) => (
              <i
                key={`${player.user._id}-${idx}`}
                className={twMerge(
                  'h-2 flex-1 rounded-[4px]',
                  getWordColor(player.colorIndex).bg
                )}
              />
            ))
          )}
        </div>
      )}

      <div className="flex flex-wrap justify-center gap-2.5">
        <RebootGameButton puzzleId={game.puzzle._id} />
        <NextLink
          className="inline-flex h-[50px] items-center justify-center rounded-medium bg-primary-100 px-7 text-base font-bold text-primary-700 transition-colors hover:bg-primary-200 dark:bg-primary/20 dark:text-primary-300"
          href="/explore"
        >
          Explorar otras sopas
        </NextLink>
      </div>

      <section className="mt-6 border-t border-divider pt-9">
        <h2 className="mb-2.5 text-[28px] font-extrabold leading-[1.1] tracking-[-0.03em] text-foreground">
          Clasificación
        </h2>
        <ol className="mx-auto m-0 max-w-[600px] list-none p-0">
          {leaderboard.map((player, index) => {
            const isMe = Boolean(
              currentUserId && player.user._id === currentUserId
            )

            return (
              <li
                key={player.user._id}
                className="grid grid-cols-[24px_44px_minmax(0,1fr)_auto] items-center gap-3.5 border-b border-divider py-3.5 text-left last:border-b-0 max-sm:gap-2.5"
              >
                <span className="text-center text-lg font-extrabold text-default-600">
                  {index + 1}
                </span>
                <span
                  aria-hidden="true"
                  className={twMerge(
                    'grid h-11 w-11 place-items-center rounded-full text-[17px] font-extrabold text-ink',
                    getWordColor(player.colorIndex).bg
                  )}
                >
                  {(player.user.name?.at(0) || '?').toUpperCase()}
                </span>
                <span className="break-words text-base font-bold text-foreground">
                  {player.user.name}
                  {isMe ? ' (tú)' : ''}
                </span>
                <span className="whitespace-nowrap text-right text-default-600">
                  <span className="block">
                    <b className="mr-0.5 text-[22px] font-extrabold tracking-[-0.02em] text-foreground">
                      {player.count}
                    </b>{' '}
                    {player.count === 1 ? 'palabra' : 'palabras'}
                  </span>
                  {showHintsUsed && (
                    <span className="block text-xs text-default-500">
                      {player.hintsUsed === 0
                        ? 'Sin pistas'
                        : `${player.hintsUsed} ${player.hintsUsed === 1 ? 'pista' : 'pistas'}`}
                    </span>
                  )}
                </span>
              </li>
            )
          })}
        </ol>
      </section>
    </div>
  )
}

export default Results
