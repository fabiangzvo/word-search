import { z } from 'zod'

import { ObjectIdSchema } from './common'

export const CreateInvitationSchema = z.object({
  gameId: ObjectIdSchema,
  toUserId: ObjectIdSchema,
})

export const RespondInvitationSchema = z.object({
  status: z.enum(['accepted', 'declined']),
})

export type CreateInvitationInput = z.infer<typeof CreateInvitationSchema>
export type RespondInvitationInput = z.infer<typeof RespondInvitationSchema>
