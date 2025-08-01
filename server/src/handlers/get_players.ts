
import { db } from '../db';
import { playersTable } from '../db/schema';
import { type Player } from '../schema';

export const getPlayers = async (): Promise<Player[]> => {
  try {
    const results = await db.select()
      .from(playersTable)
      .execute();

    return results.map(player => ({
      ...player,
      // No numeric conversions needed - all fields are already correct types
    }));
  } catch (error) {
    console.error('Failed to fetch players:', error);
    throw error;
  }
};
