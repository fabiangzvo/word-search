import { JSX } from 'react'
import { notFound, redirect } from 'next/navigation'

import Game from '@components/game'
import { getDetailGame } from '@lib/queries/game'
import mongooseConnect from '@lib/db'

import { type PuzzleGameProps } from './types'

async function PuzzleGame({ params }: PuzzleGameProps): Promise<JSX.Element> {
  const { id } = await params

  await mongooseConnect()
  const game = await getDetailGame(id)

  if (!game) notFound()
  if (game?.finishedAt) redirect(`/game/${game._id}/results`)

  const puzzleWithGameMatrix = game.matrix?.length
    ? { ...game.puzzle, matrix: game.matrix }
    : game.puzzle

  return (
    <div className="mx-auto w-full max-w-[1100px] pb-10 pt-4">
      <h1 className="mb-3 break-words text-left text-[28px] font-extrabold leading-[1.1] tracking-[-0.03em] text-foreground max-sm:text-[23px]">
        {game.puzzle.title}
      </h1>
      <Game
        finishedAt={game.finishedAt}
        gameId={game._id}
        hints={game.hints ?? []}
        mode={game.mode ?? 'word'}
        owner={game.owner}
        puzzle={puzzleWithGameMatrix}
        responses={game.responses}
        startedAt={game.startedAt}
        users={game.users}
        winner={game.winner}
      />
    </div>
  )
}

export default PuzzleGame
