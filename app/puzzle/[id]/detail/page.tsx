import { JSX } from 'react'
import { notFound } from 'next/navigation'

import { getDetailPuzzle } from '@lib/queries/puzzle'
import { getSession } from '@lib/session'
import mongooseConnect from '@lib/db'
import PuzzleDetailView from '@components/puzzleDetail'

import { PuzzleDetailProps } from './types'

async function PuzzleDetail({
  params,
}: PuzzleDetailProps): Promise<JSX.Element> {
  const { id } = await params
  const session = await getSession()

  await mongooseConnect()

  const puzzle = await getDetailPuzzle(id)

  if (!puzzle) notFound()

  const ownerId = puzzle.owner._id.toString()
  const isOwner = Boolean(session?.user?.id) && session?.user?.id === ownerId

  return (
    <PuzzleDetailView
      categories={puzzle.categories.map((item) => item.name)}
      description={puzzle.description}
      difficult={puzzle.difficult}
      id={id}
      isOwner={isOwner}
      isPublic={puzzle.isPublic}
      matrix={puzzle.matrix}
      ownerName={puzzle.owner.name}
      questions={puzzle.questions.map((question) => ({
        _id: question._id.toString(),
        label: question.label,
        answer: question.answer,
      }))}
      title={puzzle.title}
    />
  )
}

export default PuzzleDetail
