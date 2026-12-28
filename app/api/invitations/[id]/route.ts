import { type NextRequest, NextResponse } from 'next/server'
import { Types } from 'mongoose'

import mongooseConnect from '@lib/db'
import { getSession } from '@lib/session'
import Game from '@lib/models/game'
import Invitation from '@lib/models/invitation'
import { RespondInvitationSchema } from '@lib/schemas/invitation'

interface RouteContext {
  params: Promise<{ id: string }>
}

export async function PATCH(request: NextRequest, context: RouteContext) {
  try {
    const session = await getSession()

    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { id } = await context.params

    if (!Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        { error: 'ID de invitación inválido' },
        { status: 400 }
      )
    }

    const body = await request.json()
    const parsed = RespondInvitationSchema.safeParse(body)

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.format() },
        { status: 400 }
      )
    }

    await mongooseConnect()

    const invitation = await Invitation.findById(id)

    if (!invitation) {
      return NextResponse.json(
        { error: 'Invitación no encontrada' },
        { status: 404 }
      )
    }

    if (String(invitation.toUser) !== session.user.id) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    if (parsed.data.status === 'accepted') {
      if (invitation.expiresAt <= new Date()) {
        return NextResponse.json(
          { error: 'La invitación ha expirado' },
          { status: 410 }
        )
      }

      const game = await Game.findById(invitation.game)
        .select('finishedAt')
        .lean()

      if (!game || game.finishedAt) {
        return NextResponse.json(
          { error: 'La partida ya no está disponible' },
          { status: 410 }
        )
      }
    }

    invitation.status = parsed.data.status
    await invitation.save()

    return NextResponse.json({
      ok: true,
      gameId: String(invitation.game),
      status: invitation.status,
    })
  } catch (error) {
    console.error(error)

    return NextResponse.json(
      { error: 'Internal Server Error' },
      { status: 500 }
    )
  }
}
