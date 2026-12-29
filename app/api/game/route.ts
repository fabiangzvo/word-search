import { NextResponse } from 'next/server'
import { CreateGameSchema } from '@schemas/game'
import { insertGame } from '@queries/game'
import mongooseConnect from '@lib/db'
import Puzzle from '@lib/models/puzzle'
import { generateBoard } from '@utils/wordGrid'
import { type Difficult, DifficultEnum } from '@/types/puzzle'

export async function POST(req: Request) {
  try {
    await mongooseConnect()
    const body = await req.json()

    const result = CreateGameSchema.safeParse(body)

    if (!result.success)
      return NextResponse.json(
        { error: result.error.format() },
        { status: 400 }
      )

    const puzzle = await Puzzle.findById(result.data.puzzle)
      .select('questions cols difficult matrix')
      .lean()

    if (!puzzle)
      return NextResponse.json({ message: 'Puzzle not found' }, { status: 404 })

    const words = puzzle.questions
      .map((question) => (question.answer ?? '').replace(/\s+/g, ''))
      .filter(Boolean)
    const cols = puzzle.cols || puzzle.matrix?.[0]?.length || 10
    const rows = puzzle.matrix?.length || cols
    const difficulty: Difficult =
      puzzle.difficult in DifficultEnum ? puzzle.difficult : 'medium'

    let matrix = puzzle.matrix

    if (words.length > 0) {
      try {
        matrix = generateBoard({
          words,
          cols,
          rows,
          difficulty,
          growable: true,
          random: Math.random,
        }).letters
      } catch (boardError) {
        console.error(
          'Falling back to puzzle.matrix after board generation error:',
          boardError
        )
      }
    }

    const game = await insertGame({ ...result.data, matrix })

    return NextResponse.json(game, { status: 201 })
  } catch (e) {
    console.error(e)

    return NextResponse.json({ message: 'Internal error' }, { status: 500 })
  }
}
