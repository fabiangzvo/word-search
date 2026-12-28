import { type Document, type Types } from 'mongoose'

export type InvitationStatus = 'pending' | 'accepted' | 'declined'

export interface IInvitation extends Document {
  game: Types.ObjectId
  fromUser: Types.ObjectId
  toUser: Types.ObjectId
  status: InvitationStatus
  expiresAt: Date
  createdAt: Date
  updatedAt: Date
}

export interface IUserSearchResult {
  _id: string
  name: string
  username: string
}

export interface IInvitationClient {
  _id: string
  gameId: string
  puzzleTitle: string
  fromUser: IUserSearchResult
  status: InvitationStatus
  expiresAt: string
  createdAt: string
}
