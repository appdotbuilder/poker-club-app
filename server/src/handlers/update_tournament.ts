
import { db } from '../db';
import { tournamentsTable, playersTable } from '../db/schema';
import { type UpdateTournamentInput, type Tournament } from '../schema';
import { eq } from 'drizzle-orm';

export const updateTournament = async (input: UpdateTournamentInput): Promise<Tournament> => {
  try {
    // Verify tournament exists
    const existingTournament = await db.select()
      .from(tournamentsTable)
      .where(eq(tournamentsTable.id, input.id))
      .execute();

    if (existingTournament.length === 0) {
      throw new Error(`Tournament with id ${input.id} not found`);
    }

    // If champion_id is provided, verify the player exists
    if (input.champion_id !== undefined && input.champion_id !== null) {
      const existingPlayer = await db.select()
        .from(playersTable)
        .where(eq(playersTable.id, input.champion_id))
        .execute();

      if (existingPlayer.length === 0) {
        throw new Error(`Player with id ${input.champion_id} not found`);
      }
    }

    // Build update object with only provided fields
    const updateData: any = {
      updated_at: new Date()
    };

    if (input.name !== undefined) {
      updateData.name = input.name;
    }
    if (input.date !== undefined) {
      updateData.date = input.date;
    }
    if (input.guaranteed_prize !== undefined) {
      updateData.guaranteed_prize = input.guaranteed_prize.toString(); // Convert number to string for numeric column
    }
    if (input.image_url !== undefined) {
      updateData.image_url = input.image_url;
    }
    if (input.champion_id !== undefined) {
      updateData.champion_id = input.champion_id;
    }

    // Update tournament record
    const result = await db.update(tournamentsTable)
      .set(updateData)
      .where(eq(tournamentsTable.id, input.id))
      .returning()
      .execute();

    // Convert numeric fields back to numbers before returning
    const tournament = result[0];
    return {
      ...tournament,
      guaranteed_prize: parseFloat(tournament.guaranteed_prize) // Convert string back to number
    };
  } catch (error) {
    console.error('Tournament update failed:', error);
    throw error;
  }
};
