import { type NextRequest, NextResponse } from 'next/server'
import User from '@lib/models/user'
import mongooseConnect from '@lib/db'

export async function POST(request: NextRequest) {
  try {
    await mongooseConnect()
    const { email, password, name, username } = await request.json()

    if (!email || !password || !username) {
      return NextResponse.json(
        { error: 'Email, password and username are required' },
        { status: 400 }
      )
    }

    const existingUser = await User.findOne({ email }).exec()

    if (existingUser) {
      return NextResponse.json(
        { error: 'User already exists' },
        { status: 400 }
      )
    }

    await new User({
      email,
      password,
      name,
      username,
    }).save()

    return NextResponse.json({ message: 'User created successfully' })
  } catch (error) {
    console.error(error)

    return NextResponse.json(
      { error: 'Internal Server Error' },
      { status: 500 }
    )
  }
}
