import mongoose, { Schema, type Model } from 'mongoose'

import { type IInvitation } from '@/types/invitation'

const invitationSchema = new Schema<IInvitation>(
  {
    game: { type: Schema.Types.ObjectId, ref: 'games', required: true },
    fromUser: { type: Schema.Types.ObjectId, ref: 'users', required: true },
    toUser: { type: Schema.Types.ObjectId, ref: 'users', required: true },
    status: {
      type: String,
      enum: ['pending', 'accepted', 'declined'],
      default: 'pending',
      required: true,
    },
    expiresAt: { type: Date, required: true },
  },
  {
    timestamps: true,
  }
)

invitationSchema.index({ game: 1, toUser: 1 }, { unique: true })
invitationSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 })
invitationSchema.index({ toUser: 1, status: 1, expiresAt: 1 })

export default (mongoose.models?.invitations as Model<IInvitation>) ??
  mongoose.model<IInvitation>('invitations', invitationSchema)
