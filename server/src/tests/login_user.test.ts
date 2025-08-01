
import { afterEach, beforeEach, describe, expect, it } from 'bun:test';
import { resetDB, createDB } from '../helpers';
import { db } from '../db';
import { usersTable } from '../db/schema';
import { type LoginInput } from '../schema';
import { loginUser } from '../handlers/login_user';

// Test input
const testInput: LoginInput = {
  email: 'test@example.com',
  password: 'password123'
};

// Helper to decode simple token
const decodeToken = (token: string) => {
  return JSON.parse(Buffer.from(token, 'base64').toString());
};

describe('loginUser', () => {
  beforeEach(createDB);
  afterEach(resetDB);

  it('should authenticate valid user credentials', async () => {
    // Create test user (storing password as plain text for demo)
    await db.insert(usersTable)
      .values({
        email: testInput.email,
        password_hash: testInput.password, // Simplified for demo
        role: 'player'
      })
      .execute();

    const result = await loginUser(testInput);

    // Verify user data
    expect(result.user.email).toEqual(testInput.email);
    expect(result.user.role).toEqual('player');
    expect(result.user.id).toBeDefined();
    expect(result.user.created_at).toBeInstanceOf(Date);
    expect(result.user.updated_at).toBeInstanceOf(Date);

    // Verify token is valid
    expect(result.token).toBeDefined();
    const decoded = decodeToken(result.token);
    expect(decoded.userId).toEqual(result.user.id);
    expect(decoded.email).toEqual(testInput.email);
    expect(decoded.role).toEqual('player');
    expect(decoded.exp).toBeGreaterThan(Date.now());
  });

  it('should throw error for non-existent user', async () => {
    expect(loginUser(testInput)).rejects.toThrow(/invalid email or password/i);
  });

  it('should throw error for incorrect password', async () => {
    // Create test user with different password
    await db.insert(usersTable)
      .values({
        email: testInput.email,
        password_hash: 'different_password',
        role: 'player'
      })
      .execute();

    expect(loginUser(testInput)).rejects.toThrow(/invalid email or password/i);
  });

  it('should authenticate admin users', async () => {
    // Create admin user
    await db.insert(usersTable)
      .values({
        email: testInput.email,
        password_hash: testInput.password,
        role: 'admin'
      })
      .execute();

    const result = await loginUser(testInput);

    expect(result.user.role).toEqual('admin');
    
    // Verify token contains admin role
    const decoded = decodeToken(result.token);
    expect(decoded.role).toEqual('admin');
  });

  it('should handle case-sensitive email matching', async () => {
    // Create user with lowercase email
    await db.insert(usersTable)
      .values({
        email: testInput.email.toLowerCase(),
        password_hash: testInput.password,
        role: 'player'
      })
      .execute();

    // Try to login with uppercase email
    const uppercaseInput = {
      ...testInput,
      email: testInput.email.toUpperCase()
    };

    expect(loginUser(uppercaseInput)).rejects.toThrow(/invalid email or password/i);
  });
});
