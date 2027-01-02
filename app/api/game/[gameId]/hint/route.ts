import { type NextRequest, NextResponse } from 'next/server'
import { Types } from 'mongoose'

import mongooseConnect from '@lib/db'
import { getSession } from '@lib/session'
import Game from '@lib/models/game'
import { UseHintSchema } from '@lib/schemas/game'
import { getMaskedAnswer, getMaxHints } from '@components/game/utils'
import { type Question } from '@/types/puzzle'

interface RouteContext {
  params: Promise<{ gameId: string }>
}

interface PopulatedGameForHint {
  _id: Types.ObjectId
  mode?: string
  finishedAt?: Date | null
  users?: Array<{ user: Types.ObjectId }>
  hints?: Array<{ user: Types.ObjectId; question: Types.ObjectId }>
  puzzle: {
    questions: Question[]
  } | null
}

export async function POST(request: NextRequest, context: RouteContext) {
  try {
    const session = await getSession()

    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { gameId } = await context.params

    if (!Types.ObjectId.isValid(gameId)) {
      return NextResponse.json(
        { error: 'ID de partida inválido' },
        { status: 400 }
      )
    }

    const body = await request.json()
    const parsed = UseHintSchema.safeParse(body)

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.format() },
        { status: 400 }
      )
    }

    const { questionId } = parsed.data
    const userId = session.user.id

    await mongooseConnect()

    const game = (await Game.findById(gameId)
      .select('mode finishedAt users.user hints puzzle')
      .populate({ path: 'puzzle', select: 'questions' })
      .lean()) as unknown as PopulatedGameForHint | null

    if (!game || !game.puzzle) {
      return NextResponse.json(
        { error: 'Partida no encontrada' },
        { status: 404 }
      )
    }

    if (game.mode !== 'clue') {
      return NextResponse.json(
        { error: 'Las pistas solo están disponibles en el modo Pista' },
        { status: 400 }
      )
    }

    if (game.finishedAt) {
      return NextResponse.json(
        { error: 'La partida ya ha terminado' },
        { status: 400 }
      )
    }

    const isParticipant = (game.users ?? []).some(
      (entry) => String(entry.user) === userId
    )

    if (!isParticipant) {
      return NextResponse.json(
        { error: 'No perteneces a esta partida' },
        { status: 403 }
      )
    }

    const question = game.puzzle.questions.find(
      (item) => String(item._id) === questionId
    )

    if (!question) {
      return NextResponse.json(
        { error: 'Pregunta no encontrada' },
        { status: 404 }
      )
    }

    const maxHints = getMaxHints(game.puzzle.questions.length)
    const myHints = (game.hints ?? []).filter(
      (hint) => String(hint.user) === userId
    )
    const alreadyUsed = myHints.some(
      (hint) => String(hint.question) === questionId
    )

    if (alreadyUsed) {
      return NextResponse.json({
        maskedAnswer: getMaskedAnswer(question.answer),
        hintsLeft: Math.max(0, maxHints - myHints.length),
      })
    }

    if (myHints.length >= maxHints) {
      return NextResponse.json(
        { error: 'No te quedan pistas disponibles' },
        { status: 409 }
      )
    }

    await Game.findByIdAndUpdate(gameId, {
      $push: {
        hints: {
          user: new Types.ObjectId(userId),
          question: new Types.ObjectId(questionId),
        },
      },
    })

    return NextResponse.json({
      maskedAnswer: getMaskedAnswer(question.answer),
      hintsLeft: Math.max(0, maxHints - myHints.length - 1),
    })
  } catch (error) {
    console.error(error)

    return NextResponse.json(
      { error: 'Internal Server Error' },
      { status: 500 }
    )
  }
}
