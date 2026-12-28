import { type NextRequest, NextResponse } from 'next/server'
import { Types } from 'mongoose'

import mongooseConnect from '@lib/db'
import { getSession } from '@lib/session'
import Game from '@lib/models/game'
import User from '@lib/models/user'
import Invitation from '@lib/models/invitation'
import { CreateInvitationSchema } from '@lib/schemas/invitation'
import { type IInvitationClient } from '@/types/invitation'

const INVITATION_TTL_MS = 30 * 60 * 1000

interface PopulatedInvitation {
  _id: Types.ObjectId
  status: IInvitationClient['status']
  expiresAt: Date
  createdAt: Date
  fromUser: {
    _id: Types.ObjectId
    name: string
    username: string
  } | null
  game: {
    _id: Types.ObjectId
    finishedAt?: Date | null
    puzzle: {
      title?: string
    } | null
  } | null
}

export async function GET() {
  try {
    const session = await getSession()

    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    await mongooseConnect()

    const invitations = (await Invitation.find({
      toUser: new Types.ObjectId(session.user.id),
      status: 'pending',
      expiresAt: { $gt: new Date() },
    })
      .sort({ createdAt: -1 })
      .populate('fromUser', 'name username')
      .populate({
        path: 'game',
        select: 'finishedAt puzzle',
        populate: { path: 'puzzle', select: 'title' },
      })
      .lean()) as unknown as PopulatedInvitation[]

    const activeInvitations: IInvitationClient[] = invitations
      .filter(
        (item) => item.game && !item.game.finishedAt && item.fromUser !== null
      )
      .map((item) => ({
        _id: String(item._id),
        gameId: String(item.game!._id),
        puzzleTitle: item.game!.puzzle?.title ?? 'Sopa de letras',
        fromUser: {
          _id: String(item.fromUser!._id),
          name: item.fromUser!.name,
          username: item.fromUser!.username,
        },
        status: item.status,
        expiresAt: item.expiresAt.toISOString(),
        createdAt: item.createdAt.toISOString(),
      }))

    return NextResponse.json(activeInvitations)
  } catch (error) {
    console.error(error)

    return NextResponse.json(
      { error: 'Internal Server Error' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getSession()

    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()
    const parsed = CreateInvitationSchema.safeParse(body)

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.format() },
        { status: 400 }
      )
    }

    const { gameId, toUserId } = parsed.data

    if (toUserId === session.user.id) {
      return NextResponse.json(
        { error: 'No puedes invitarte a ti mismo' },
        { status: 400 }
      )
    }

    await mongooseConnect()

    const [game, targetUser] = await Promise.all([
      Game.findById(gameId).select('owner finishedAt').lean(),
      User.findById(toUserId).select('_id').lean(),
    ])

    if (!game) {
      return NextResponse.json(
        { error: 'Partida no encontrada' },
        { status: 404 }
      )
    }

    if (String(game.owner) !== session.user.id) {
      return NextResponse.json(
        { error: 'Solo el creador puede invitar jugadores' },
        { status: 403 }
      )
    }

    if (game.finishedAt) {
      return NextResponse.json(
        { error: 'La partida ya ha terminado' },
        { status: 400 }
      )
    }

    if (!targetUser) {
      return NextResponse.json(
        { error: 'Usuario no encontrado' },
        { status: 404 }
      )
    }

    const existing = await Invitation.findOne({
      game: new Types.ObjectId(gameId),
      toUser: new Types.ObjectId(toUserId),
    }).lean()

    if (existing) {
      if (existing.status === 'pending' && existing.expiresAt > new Date()) {
        return NextResponse.json(
          { error: 'Este usuario ya tiene una invitación pendiente' },
          { status: 409 }
        )
      }

      const updated = await Invitation.findByIdAndUpdate(
        existing._id,
        {
          status: 'pending',
          fromUser: new Types.ObjectId(session.user.id),
          expiresAt: new Date(Date.now() + INVITATION_TTL_MS),
        },
        { new: true }
      ).lean()

      return NextResponse.json(
        { _id: String(updated?._id), status: 'pending' },
        { status: 201 }
      )
    }

    const invitation = await Invitation.create({
      game: new Types.ObjectId(gameId),
      fromUser: new Types.ObjectId(session.user.id),
      toUser: new Types.ObjectId(toUserId),
      status: 'pending',
      expiresAt: new Date(Date.now() + INVITATION_TTL_MS),
    })

    return NextResponse.json(
      { _id: String(invitation._id), status: invitation.status },
      { status: 201 }
    )
  } catch (error) {
    console.error(error)

    return NextResponse.json(
      { error: 'Internal Server Error' },
      { status: 500 }
    )
  }
}
