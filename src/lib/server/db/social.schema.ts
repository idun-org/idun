import { index, pgTable, text, timestamp } from 'drizzle-orm/pg-core'
import { session, user } from './auth.schema'

// OAuth state is encrypted by the Node worker. No reusable access/refresh tokens
// are kept: this integration proves control, then revokes its temporary grant.
export const atprotoFlow = pgTable('atproto_flow', {
  id: text('id').primaryKey(),
  ownerId: text('owner_id').notNull().references(() => user.id, { onDelete: 'cascade' }),
  sessionId: text('session_id').notNull().references(() => session.id, { onDelete: 'cascade' }),
  personaId: text('persona_id').notNull(),
  stateHash: text('state_hash').unique(),
  encryptedState: text('encrypted_state'),
  status: text('status').notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull(),
  expiresAt: timestamp('expires_at', { withTimezone: true }).notNull()
}, table => [index('atproto_flow_owner_idx').on(table.ownerId), index('atproto_flow_expiry_idx').on(table.expiresAt)])
