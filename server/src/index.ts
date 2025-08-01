
import { initTRPC } from '@trpc/server';
import { createHTTPServer } from '@trpc/server/adapters/standalone';
import 'dotenv/config';
import cors from 'cors';
import superjson from 'superjson';
import { z } from 'zod';

// Import schemas
import {
  registerInputSchema,
  loginInputSchema,
  createPlayerInputSchema,
  updatePlayerInputSchema,
  createTournamentInputSchema,
  updateTournamentInputSchema,
  registerForTournamentInputSchema,
  sendPushNotificationInputSchema
} from './schema';

// Import handlers
import { registerUser } from './handlers/register_user';
import { loginUser } from './handlers/login_user';
import { createPlayer } from './handlers/create_player';
import { getPlayers } from './handlers/get_players';
import { updatePlayer } from './handlers/update_player';
import { createTournament } from './handlers/create_tournament';
import { getTournaments } from './handlers/get_tournaments';
import { updateTournament } from './handlers/update_tournament';
import { registerForTournament } from './handlers/register_for_tournament';
import { getTournamentRegistrations } from './handlers/get_tournament_registrations';
import { sendPushNotification } from './handlers/send_push_notification';

const t = initTRPC.create({
  transformer: superjson,
});

const publicProcedure = t.procedure;
const router = t.router;

const appRouter = router({
  healthcheck: publicProcedure.query(() => {
    return { status: 'ok', timestamp: new Date().toISOString() };
  }),

  // Authentication routes
  register: publicProcedure
    .input(registerInputSchema)
    .mutation(({ input }) => registerUser(input)),

  login: publicProcedure
    .input(loginInputSchema)
    .mutation(({ input }) => loginUser(input)),

  // Player management routes
  createPlayer: publicProcedure
    .input(createPlayerInputSchema)
    .mutation(({ input }) => createPlayer(input)),

  getPlayers: publicProcedure
    .query(() => getPlayers()),

  updatePlayer: publicProcedure
    .input(updatePlayerInputSchema)
    .mutation(({ input }) => updatePlayer(input)),

  // Tournament routes
  createTournament: publicProcedure
    .input(createTournamentInputSchema)
    .mutation(({ input }) => createTournament(input)),

  getTournaments: publicProcedure
    .query(() => getTournaments()),

  updateTournament: publicProcedure
    .input(updateTournamentInputSchema)
    .mutation(({ input }) => updateTournament(input)),

  // Tournament registration routes
  registerForTournament: publicProcedure
    .input(registerForTournamentInputSchema)
    .mutation(({ input }) => registerForTournament(input)),

  getTournamentRegistrations: publicProcedure
    .input(z.object({ tournamentId: z.number() }))
    .query(({ input }) => getTournamentRegistrations(input.tournamentId)),

  // Push notification routes
  sendPushNotification: publicProcedure
    .input(sendPushNotificationInputSchema)
    .mutation(({ input }) => sendPushNotification(input)),
});

export type AppRouter = typeof appRouter;

async function start() {
  const port = process.env['SERVER_PORT'] || 2022;
  const server = createHTTPServer({
    middleware: (req, res, next) => {
      cors()(req, res, next);
    },
    router: appRouter,
    createContext() {
      return {};
    },
  });
  server.listen(port);
  console.log(`TRPC server listening at port: ${port}`);
}

start();
