import { type JSX } from 'react'
import { notFound } from 'next/navigation'

import { PuzzleForm } from '@components/puzzleForm'
import { getDetailPuzzle } from '@lib/queries/puzzle'
import mongooseConnect from '@lib/db'

interface EditPuzzleProps {
  params: Promise<{ id: string }>
}

export default async function EditPuzzle({
  params,
}: EditPuzzleProps): Promise<JSX.Element> {
  const { id } = await params

  await mongooseConnect()
  const puzzle = await getDetailPuzzle(id)

  if (!puzzle) notFound()

  return (
    <div className="mx-auto flex w-full flex-col items-center pt-4">
      <h1 className="text-balance text-center text-[clamp(2.125rem,7vw,3rem)] font-extrabold leading-[1.02] tracking-[-0.035em] text-foreground">
        Editar sopa de letras
      </h1>
      <PuzzleForm
        defaultValues={{
          title: puzzle.title,
          difficult: puzzle.difficult,
          numberOfQuestions: puzzle.questions.length,
          categories: puzzle.categories.map((category) => category.name),
          numberOfRows: puzzle.cols || puzzle.matrix.length,
          description: puzzle.description,
          questions: puzzle.questions.map((question) => ({
            label: question.label,
            answer: question.answer,
          })),
          matrix: puzzle.matrix,
          prompt: puzzle.prompt,
        }}
        puzzleId={id}
      />
    </div>
  )
}
