
import { db } from '../db';
import { usersTable } from '../db/schema';
import { type LoginInput, type AuthResponse } from '../schema';
import { eq } from 'drizzle-orm';

const JWT_SECRET = process.env['JWT_SECRET'] || 'your-secret-key';

// Simple password comparison (in a real app, use bcrypt)
const comparePasswords = async (plaintext: string, hash: string): Promise<boolean> => {
  // For demo purposes, assume passwords are stored as plain text
  // In production, use proper bcrypt comparison
  return plaintext === hash;
};

// Simple JWT-like token generation (in a real app, use proper JWT library)
const generateToken = (payload: { userId: number; email: string; role: string }): string => {
  // For demo purposes, create a simple token
  // In production, use proper JWT signing
  const tokenData = {
    ...payload,
    exp: Date.now() + (7 * 24 * 60 * 60 * 1000) // 7 days
  };
  return Buffer.from(JSON.stringify(tokenData)).toString('base64');
};

export const loginUser = async (input: LoginInput): Promise<AuthResponse> => {
  try {
    // Find user by email
    const users = await db.select()
      .from(usersTable)
      .where(eq(usersTable.email, input.email))
      .execute();

    if (users.length === 0) {
      throw new Error('Invalid email or password');
    }

    const user = users[0];

    // Verify password (simplified for demo)
    const isPasswordValid = await comparePasswords(input.password, user.password_hash);
    if (!isPasswordValid) {
      throw new Error('Invalid email or password');
    }

    // Generate token
    const token = generateToken({
      userId: user.id,
      email: user.email,
      role: user.role
    });

    return {
      user,
      token
    };
  } catch (error) {
    console.error('User login failed:', error);
    throw error;
  }
};
