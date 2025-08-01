
import { db } from '../db';
import { playersTable } from '../db/schema';
import { type UpdatePlayerInput, type Player } from '../schema';
import { eq } from 'drizzle-orm';

export const updatePlayer = async (input: UpdatePlayerInput): Promise<Player> => {
  try {
    // Build update object with only provided fields
    const updateData: Partial<{
      name: string;
      photo_url: string | null;
      phone: string | null;
      email: string;
      state: string | null;
      city: string | null;
      updated_at: Date;
    }> = {
      updated_at: new Date()
    };

    if (input.name !== undefined) {
      updateData.name = input.name;
    }
    if (input.photo_url !== undefined) {
      updateData.photo_url = input.photo_url;
    }
    if (input.phone !== undefined) {
      updateData.phone = input.phone;
    }
    if (input.email !== undefined) {
      updateData.email = input.email;
    }
    if (input.state !== undefined) {
      updateData.state = input.state;
    }
    if (input.city !== undefined) {
      updateData.city = input.city;
    }

    // Update the player record
    const result = await db.update(playersTable)
      .set(updateData)
      .where(eq(playersTable.id, input.id))
      .returning()
      .execute();

    if (result.length === 0) {
      throw new Error(`Player with id ${input.id} not found`);
    }

    return result[0];
  } catch (error) {
    console.error('Player update failed:', error);
    throw error;
  }
};
