
import { db } from '../db';
import { tournamentRegistrationsTable, tournamentsTable, playersTable } from '../db/schema';
import { type RegisterForTournamentInput, type TournamentRegistration } from '../schema';
import { eq, and } from 'drizzle-orm';

export const registerForTournament = async (input: RegisterForTournamentInput): Promise<TournamentRegistration> => {
  try {
    // Verify tournament exists
    const tournaments = await db.select()
      .from(tournamentsTable)
      .where(eq(tournamentsTable.id, input.tournament_id))
      .execute();

    if (tournaments.length === 0) {
      throw new Error('Tournament not found');
    }

    // Verify player exists
    const players = await db.select()
      .from(playersTable)
      .where(eq(playersTable.id, input.player_id))
      .execute();

    if (players.length === 0) {
      throw new Error('Player not found');
    }

    // Check for existing registration
    const existingRegistrations = await db.select()
      .from(tournamentRegistrationsTable)
      .where(
        and(
          eq(tournamentRegistrationsTable.tournament_id, input.tournament_id),
          eq(tournamentRegistrationsTable.player_id, input.player_id)
        )
      )
      .execute();

    if (existingRegistrations.length > 0) {
      throw new Error('Player is already registered for this tournament');
    }

    // Create tournament registration
    const result = await db.insert(tournamentRegistrationsTable)
      .values({
        tournament_id: input.tournament_id,
        player_id: input.player_id
      })
      .returning()
      .execute();

    return result[0];
  } catch (error) {
    console.error('Tournament registration failed:', error);
    throw error;
  }
};
