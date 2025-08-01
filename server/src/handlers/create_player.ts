
import { db } from '../db';
import { playersTable, usersTable } from '../db/schema';
import { type CreatePlayerInput, type Player } from '../schema';

export const createPlayer = async (input: CreatePlayerInput): Promise<Player> => {
  try {
    // First, create a user account for the player
    // Generate a simple password hash (in production, use proper hashing)
    const tempPassword = 'temp123456';
    const passwordHash = `hashed_${tempPassword}_${Date.now()}`;

    const userResult = await db.insert(usersTable)
      .values({
        email: input.email,
        password_hash: passwordHash,
        role: 'player' as const
      })
      .returning()
      .execute();

    const user = userResult[0];

    // Now create the player profile associated with the user
    const playerResult = await db.insert(playersTable)
      .values({
        user_id: user.id,
        name: input.name,
        photo_url: input.photo_url,
        phone: input.phone,
        email: input.email,
        state: input.state,
        city: input.city
      })
      .returning()
      .execute();

    const player = playerResult[0];
    return player;
  } catch (error) {
    console.error('Player creation failed:', error);
    throw error;
  }
};
