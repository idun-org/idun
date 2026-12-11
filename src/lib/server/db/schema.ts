import { boolean, index, jsonb, pgTable, text, timestamp } from 'drizzle-orm/pg-core'
import { user, session } from './auth.schema'
export * from './auth.schema'
export * from './social.schema'

export const adminSetting = pgTable('admin_setting', {
  key: text('key').primaryKey(),
  enabled: boolean('enabled').notNull(),
  updatedBy: text('updated_by').references(() => user.id, { onDelete: 'set null' }),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull()
})

export const adminAudit = pgTable('admin_audit', {
  id: text('id').primaryKey(),
  actorId: text('actor_id').references(() => user.id, { onDelete: 'set null' }),
  targetId: text('target_id').references(() => user.id, { onDelete: 'set null' }),
  action: text('action').notNull(),
  status: text('status').notNull().$type<'started' | 'applied' | 'failed'>(),
  source: text('source').notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull(),
  completedAt: timestamp('completed_at', { withTimezone: true })
}, table => [index('admin_audit_created_idx').on(table.createdAt)])

// Private control-plane mapping. Each persona has its own native Better Auth
// principal so the provider's pairwise algorithm never uses the owner as seed.
export const persona = pgTable('persona', {
  id: text('id').primaryKey(),
  ownerId: text('owner_id').notNull().references(() => user.id, { onDelete: 'restrict' }),
  principalId: text('principal_id').notNull().unique().references(() => user.id, { onDelete: 'cascade' }),
  label: text('label').notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull()
}, (table) => [index('persona_owner_idx').on(table.ownerId)])

export const hostedIdentity = pgTable('hosted_identity', {
  id: text('id').primaryKey(),
  personaId: text('persona_id').notNull().references(() => persona.id, { onDelete: 'restrict' }),
  did: text('did').notNull().unique(),
  handle: text('handle').notNull(),
  pds: text('pds').notNull(),
  connectedAt: timestamp('connected_at', { withTimezone: true }).notNull(),
  controlVerifiedAt: timestamp('control_verified_at', { withTimezone: true }).notNull()
}, (table) => [index('hosted_identity_persona_idx').on(table.personaId)])

export const pdsOperation = pgTable('pds_operation', {
  id: text('id').primaryKey(),
  ownerId: text('owner_id').notNull().references(() => user.id, { onDelete: 'cascade' }),
  sessionId: text('session_id').references(() => session.id, { onDelete: 'set null' }),
  personaId: text('persona_id').references(() => persona.id, { onDelete: 'set null' }),
  kind: text('kind').notNull().$type<'create' | 'connect'>(),
  status: text('status').notNull().$type<'draft' | 'pending' | 'complete' | 'uncertain' | 'rejected'>(),
  handle: text('handle'),
  startedAt: timestamp('started_at', { withTimezone: true }),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull(),
  expiresAt: timestamp('expires_at', { withTimezone: true }).notNull()
}, (table) => [index('pds_operation_owner_idx').on(table.ownerId)])

export const identityVerification = pgTable('identity_verification', {
  id: text('id').primaryKey(),
  userId: text('user_id').notNull().references(() => user.id, { onDelete: 'cascade' }),
  provider: text('provider').notNull(),
  credentialType: text('credential_type').notNull(),
  environment: text('environment').notNull(),
  status: text('status').notNull(),
  verifiedAt: timestamp('verified_at', { withTimezone: true }).notNull(),
  expiresAt: timestamp('expires_at', { withTimezone: true }).notNull(),
  assurance: text('assurance').notNull()
}, (table) => [index('identity_user_idx').on(table.userId)])

export const verificationTransaction = pgTable('verification_transaction', {
  id: text('id').primaryKey(),
  userId: text('user_id').notNull().references(() => user.id, { onDelete: 'cascade' }),
  sessionId: text('session_id').notNull().references(() => session.id, { onDelete: 'cascade' }),
  provider: text('provider').notNull(),
  environment: text('environment').notNull(),
  status: text('status').notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull(),
  expiresAt: timestamp('expires_at', { withTimezone: true }).notNull(),
  resumeQuery: text('resume_query').notNull(),
  completionHash: text('completion_hash').unique(),
  result: jsonb('result').$type<{ docType: string, validUntil: number }>()
}, (table) => [index('transaction_session_idx').on(table.sessionId), index('transaction_expiry_idx').on(table.expiresAt)])

export const verificationReplay = pgTable('verification_replay', {
  id: text('id').primaryKey(),
  expiresAt: timestamp('expires_at', { withTimezone: true }).notNull()
})
