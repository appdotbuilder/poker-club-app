
import { z } from 'zod';

// User roles enum
export const userRoleSchema = z.enum(['player', 'admin']);
export type UserRole = z.infer<typeof userRoleSchema>;

// User schema
export const userSchema = z.object({
  id: z.number(),
  email: z.string().email(),
  password_hash: z.string(),
  role: userRoleSchema,
  created_at: z.coerce.date(),
  updated_at: z.coerce.date()
});

export type User = z.infer<typeof userSchema>;

// Player profile schema
export const playerSchema = z.object({
  id: z.number(),
  user_id: z.number(),
  name: z.string(),
  photo_url: z.string().nullable(),
  phone: z.string().nullable(),
  email: z.string().email(),
  state: z.string().nullable(),
  city: z.string().nullable(),
  created_at: z.coerce.date(),
  updated_at: z.coerce.date()
});

export type Player = z.infer<typeof playerSchema>;

// Tournament schema
export const tournamentSchema = z.object({
  id: z.number(),
  name: z.string(),
  date: z.coerce.date(),
  guaranteed_prize: z.number(),
  image_url: z.string().nullable(),
  champion_id: z.number().nullable(),
  created_at: z.coerce.date(),
  updated_at: z.coerce.date()
});

export type Tournament = z.infer<typeof tournamentSchema>;

// Tournament registration schema
export const tournamentRegistrationSchema = z.object({
  id: z.number(),
  tournament_id: z.number(),
  player_id: z.number(),
  registered_at: z.coerce.date()
});

export type TournamentRegistration = z.infer<typeof tournamentRegistrationSchema>;

// Push notification schema
export const pushNotificationSchema = z.object({
  id: z.number(),
  title: z.string(),
  message: z.string(),
  target_role: userRoleSchema.nullable(), // null means send to all users
  sent_at: z.coerce.date()
});

export type PushNotification = z.infer<typeof pushNotificationSchema>;

// Input schemas for authentication
export const registerInputSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
  role: userRoleSchema
});

export type RegisterInput = z.infer<typeof registerInputSchema>;

export const loginInputSchema = z.object({
  email: z.string().email(),
  password: z.string()
});

export type LoginInput = z.infer<typeof loginInputSchema>;

// Input schemas for player management
export const createPlayerInputSchema = z.object({
  name: z.string(),
  photo_url: z.string().nullable(),
  phone: z.string().nullable(),
  email: z.string().email(),
  state: z.string().nullable(),
  city: z.string().nullable()
});

export type CreatePlayerInput = z.infer<typeof createPlayerInputSchema>;

export const updatePlayerInputSchema = z.object({
  id: z.number(),
  name: z.string().optional(),
  photo_url: z.string().nullable().optional(),
  phone: z.string().nullable().optional(),
  email: z.string().email().optional(),
  state: z.string().nullable().optional(),
  city: z.string().nullable().optional()
});

export type UpdatePlayerInput = z.infer<typeof updatePlayerInputSchema>;

// Input schemas for tournament management
export const createTournamentInputSchema = z.object({
  name: z.string(),
  date: z.coerce.date(),
  guaranteed_prize: z.number().positive(),
  image_url: z.string().nullable()
});

export type CreateTournamentInput = z.infer<typeof createTournamentInputSchema>;

export const updateTournamentInputSchema = z.object({
  id: z.number(),
  name: z.string().optional(),
  date: z.coerce.date().optional(),
  guaranteed_prize: z.number().positive().optional(),
  image_url: z.string().nullable().optional(),
  champion_id: z.number().nullable().optional()
});

export type UpdateTournamentInput = z.infer<typeof updateTournamentInputSchema>;

// Input schema for tournament registration
export const registerForTournamentInputSchema = z.object({
  tournament_id: z.number(),
  player_id: z.number()
});

export type RegisterForTournamentInput = z.infer<typeof registerForTournamentInputSchema>;

// Input schema for push notifications
export const sendPushNotificationInputSchema = z.object({
  title: z.string(),
  message: z.string(),
  target_role: userRoleSchema.nullable()
});

export type SendPushNotificationInput = z.infer<typeof sendPushNotificationInputSchema>;

// Authentication response schema
export const authResponseSchema = z.object({
  user: userSchema,
  token: z.string()
});

export type AuthResponse = z.infer<typeof authResponseSchema>;
