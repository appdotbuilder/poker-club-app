
import { db } from '../db';
import { tournamentRegistrationsTable } from '../db/schema';
import { type TournamentRegistration } from '../schema';
import { eq } from 'drizzle-orm';

export const getTournamentRegistrations = async (tournamentId: number): Promise<TournamentRegistration[]> => {
  try {
    const results = await db.select()
      .from(tournamentRegistrationsTable)
      .where(eq(tournamentRegistrationsTable.tournament_id, tournamentId))
      .execute();

    return results;
  } catch (error) {
    console.error('Failed to get tournament registrations:', error);
    throw error;
  }
};
