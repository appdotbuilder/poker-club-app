
import { db } from '../db';
import { usersTable, playersTable } from '../db/schema';
import { type RegisterInput, type AuthResponse } from '../schema';
import { eq } from 'drizzle-orm';

export const registerUser = async (input: RegisterInput): Promise<AuthResponse> => {
  try {
    // Check if user already exists
    const existingUsers = await db.select()
      .from(usersTable)
      .where(eq(usersTable.email, input.email))
      .execute();

    if (existingUsers.length > 0) {
      throw new Error('User already exists with this email');
    }

    // Hash password (simplified - in production use bcrypt)
    const password_hash = `hashed_${input.password}`;

    // Insert user record
    const userResult = await db.insert(usersTable)
      .values({
        email: input.email,
        password_hash: password_hash,
        role: input.role
      })
      .returning()
      .execute();

    const user = userResult[0];

    // Create player profile if role is 'player'
    if (input.role === 'player') {
      await db.insert(playersTable)
        .values({
          user_id: user.id,
          name: '', // Empty name initially
          email: input.email
        })
        .execute();
    }

    // Generate JWT token (simplified - in production use proper JWT library)
    const token = `jwt_token_${user.id}_${Date.now()}`;

    return {
      user: user,
      token: token
    };
  } catch (error) {
    console.error('User registration failed:', error);
    throw error;
  }
};
