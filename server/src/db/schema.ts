
import { serial, text, pgTable, timestamp, numeric, integer, pgEnum } from 'drizzle-orm/pg-core';
import { relations } from 'drizzle-orm';

// Define enums
export const userRoleEnum = pgEnum('user_role', ['player', 'admin']);

// Users table
export const usersTable = pgTable('users', {
  id: serial('id').primaryKey(),
  email: text('email').notNull().unique(),
  password_hash: text('password_hash').notNull(),
  role: userRoleEnum('role').notNull(),
  created_at: timestamp('created_at').defaultNow().notNull(),
  updated_at: timestamp('updated_at').defaultNow().notNull()
});

// Players table
export const playersTable = pgTable('players', {
  id: serial('id').primaryKey(),
  user_id: integer('user_id').notNull().references(() => usersTable.id),
  name: text('name').notNull(),
  photo_url: text('photo_url'),
  phone: text('phone'),
  email: text('email').notNull(),
  state: text('state'),
  city: text('city'),
  created_at: timestamp('created_at').defaultNow().notNull(),
  updated_at: timestamp('updated_at').defaultNow().notNull()
});

// Tournaments table
export const tournamentsTable = pgTable('tournaments', {
  id: serial('id').primaryKey(),
  name: text('name').notNull(),
  date: timestamp('date').notNull(),
  guaranteed_prize: numeric('guaranteed_prize', { precision: 10, scale: 2 }).notNull(),
  image_url: text('image_url'),
  champion_id: integer('champion_id').references(() => playersTable.id),
  created_at: timestamp('created_at').defaultNow().notNull(),
  updated_at: timestamp('updated_at').defaultNow().notNull()
});

// Tournament registrations table
export const tournamentRegistrationsTable = pgTable('tournament_registrations', {
  id: serial('id').primaryKey(),
  tournament_id: integer('tournament_id').notNull().references(() => tournamentsTable.id),
  player_id: integer('player_id').notNull().references(() => playersTable.id),
  registered_at: timestamp('registered_at').defaultNow().notNull()
});

// Push notifications table
export const pushNotificationsTable = pgTable('push_notifications', {
  id: serial('id').primaryKey(),
  title: text('title').notNull(),
  message: text('message').notNull(),
  target_role: userRoleEnum('target_role'),
  sent_at: timestamp('sent_at').defaultNow().notNull()
});

// Define relations
export const usersRelations = relations(usersTable, ({ one }) => ({
  player: one(playersTable, {
    fields: [usersTable.id],
    references: [playersTable.user_id]
  })
}));

export const playersRelations = relations(playersTable, ({ one, many }) => ({
  user: one(usersTable, {
    fields: [playersTable.user_id],
    references: [usersTable.id]
  }),
  registrations: many(tournamentRegistrationsTable),
  championshipWins: many(tournamentsTable)
}));

export const tournamentsRelations = relations(tournamentsTable, ({ one, many }) => ({
  champion: one(playersTable, {
    fields: [tournamentsTable.champion_id],
    references: [playersTable.id]
  }),
  registrations: many(tournamentRegistrationsTable)
}));

export const tournamentRegistrationsRelations = relations(tournamentRegistrationsTable, ({ one }) => ({
  tournament: one(tournamentsTable, {
    fields: [tournamentRegistrationsTable.tournament_id],
    references: [tournamentsTable.id]
  }),
  player: one(playersTable, {
    fields: [tournamentRegistrationsTable.player_id],
    references: [playersTable.id]
  })
}));

// Export all tables for proper query building
export const tables = {
  users: usersTable,
  players: playersTable,
  tournaments: tournamentsTable,
  tournamentRegistrations: tournamentRegistrationsTable,
  pushNotifications: pushNotificationsTable
};
