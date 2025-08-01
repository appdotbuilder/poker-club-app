
import { db } from '../db';
import { tournamentsTable } from '../db/schema';
import { type Tournament } from '../schema';

export const getTournaments = async (): Promise<Tournament[]> => {
  try {
    const results = await db.select()
      .from(tournamentsTable)
      .execute();

    // Convert numeric fields back to numbers
    return results.map(tournament => ({
      ...tournament,
      guaranteed_prize: parseFloat(tournament.guaranteed_prize)
    }));
  } catch (error) {
    console.error('Failed to fetch tournaments:', error);
    throw error;
  }
};
