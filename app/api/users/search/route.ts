import { type NextRequest, NextResponse } from 'next/server'
import { Types } from 'mongoose'

import mongooseConnect from '@lib/db'
import { getSession } from '@lib/session'
import User from '@lib/models/user'

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

export async function GET(request: NextRequest) {
  try {
    const session = await getSession()

    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const query = (request.nextUrl.searchParams.get('q') ?? '')
      .replace(/^@/, '')
      .trim()

    if (query.length < 2) {
      return NextResponse.json([])
    }

    await mongooseConnect()

    const escaped = escapeRegex(query)
    const users = await User.find({
      _id: { $ne: new Types.ObjectId(session.user.id) },
      $or: [
        { username: { $regex: `^${escaped}`, $options: 'i' } },
        { name: { $regex: escaped, $options: 'i' } },
      ],
    })
      .select('_id name username')
      .limit(4)
      .lean()

    const results = users.map((user) => ({
      _id: String(user._id),
      name: user.name,
      username: user.username,
    }))

    return NextResponse.json(results)
  } catch (error) {
    console.error(error)

    return NextResponse.json(
      { error: 'Internal Server Error' },
      { status: 500 }
    )
  }
}
