import { type NextRequest, NextResponse } from 'next/server'
import { Types } from 'mongoose'

import mongooseConnect from '@lib/db'
import { getSession } from '@lib/session'
import Game from '@lib/models/game'
import { UpdateGameModeSchema } from '@lib/schemas/game'

interface RouteContext {
  params: Promise<{ gameId: string }>
}

export async function GET(_request: NextRequest, context: RouteContext) {
  try {
    const { gameId } = await context.params

    if (!Types.ObjectId.isValid(gameId)) {
      return NextResponse.json(
        { error: 'ID de partida inválido' },
        { status: 400 }
      )
    }

    await mongooseConnect()

    const game = await Game.findById(gameId).select('_id mode').lean()

    if (!game) {
      return NextResponse.json(
        { error: 'Partida no encontrada' },
        { status: 404 }
      )
    }

    return NextResponse.json({
      _id: String(game._id),
      mode: game.mode ?? 'word',
    })
  } catch (error) {
    console.error(error)

    return NextResponse.json(
      { error: 'Internal Server Error' },
      { status: 500 }
    )
  }
}

export async function PATCH(request: NextRequest, context: RouteContext) {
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
    const parsed = UpdateGameModeSchema.safeParse(body)

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.format() },
        { status: 400 }
      )
    }

    await mongooseConnect()

    const game = await Game.findById(gameId).select('owner startedAt')

    if (!game) {
      return NextResponse.json(
        { error: 'Partida no encontrada' },
        { status: 404 }
      )
    }

    if (String(game.owner) !== session.user.id) {
      return NextResponse.json(
        { error: 'Solo el creador puede cambiar el modo de juego' },
        { status: 403 }
      )
    }

    if (game.startedAt) {
      return NextResponse.json(
        { error: 'No puedes cambiar el modo una vez iniciada la partida' },
        { status: 400 }
      )
    }

    game.mode = parsed.data.mode
    await game.save()

    return NextResponse.json({
      ok: true,
      mode: game.mode,
    })
  } catch (error) {
    console.error(error)

    return NextResponse.json(
      { error: 'Internal Server Error' },
      { status: 500 }
    )
  }
}
