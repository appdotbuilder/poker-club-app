
import { db } from '../db';
import { tournamentsTable } from '../db/schema';
import { type CreateTournamentInput, type Tournament } from '../schema';

export const createTournament = async (input: CreateTournamentInput): Promise<Tournament> => {
  try {
    // Insert tournament record
    const result = await db.insert(tournamentsTable)
      .values({
        name: input.name,
        date: input.date,
        guaranteed_prize: input.guaranteed_prize.toString(), // Convert number to string for numeric column
        image_url: input.image_url
      })
      .returning()
      .execute();

    // Convert numeric fields back to numbers before returning
    const tournament = result[0];
    return {
      ...tournament,
      guaranteed_prize: parseFloat(tournament.guaranteed_prize) // Convert string back to number
    };
  } catch (error) {
    console.error('Tournament creation failed:', error);
    throw error;
  }
};
