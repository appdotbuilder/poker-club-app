
import { afterEach, beforeEach, describe, expect, it } from 'bun:test';
import { resetDB, createDB } from '../helpers';
import { db } from '../db';
import { usersTable, playersTable } from '../db/schema';
import { type RegisterInput } from '../schema';
import { registerUser } from '../handlers/register_user';
import { eq } from 'drizzle-orm';

// Test inputs
const playerInput: RegisterInput = {
  email: 'player@test.com',
  password: 'testpassword123',
  role: 'player'
};

const adminInput: RegisterInput = {
  email: 'admin@test.com',
  password: 'adminpassword123',
  role: 'admin'
};

describe('registerUser', () => {
  beforeEach(createDB);
  afterEach(resetDB);

  it('should register a player user', async () => {
    const result = await registerUser(playerInput);

    // Basic field validation
    expect(result.user.email).toEqual('player@test.com');
    expect(result.user.role).toEqual('player');
    expect(result.user.password_hash).toMatch(/^hashed_/);
    expect(result.user.id).toBeDefined();
    expect(result.user.created_at).toBeInstanceOf(Date);
    expect(result.user.updated_at).toBeInstanceOf(Date);
    expect(result.token).toMatch(/^jwt_token_/);
  });

  it('should register an admin user', async () => {
    const result = await registerUser(adminInput);

    // Basic field validation
    expect(result.user.email).toEqual('admin@test.com');
    expect(result.user.role).toEqual('admin');
    expect(result.user.password_hash).toMatch(/^hashed_/);
    expect(result.user.id).toBeDefined();
    expect(result.user.created_at).toBeInstanceOf(Date);
    expect(result.user.updated_at).toBeInstanceOf(Date);
    expect(result.token).toMatch(/^jwt_token_/);
  });

  it('should save user to database', async () => {
    const result = await registerUser(playerInput);

    // Query user from database
    const users = await db.select()
      .from(usersTable)
      .where(eq(usersTable.id, result.user.id))
      .execute();

    expect(users).toHaveLength(1);
    expect(users[0].email).toEqual('player@test.com');
    expect(users[0].role).toEqual('player');
    expect(users[0].password_hash).toMatch(/^hashed_/);
    expect(users[0].created_at).toBeInstanceOf(Date);
  });

  it('should create player profile for player role', async () => {
    const result = await registerUser(playerInput);

    // Query player profile from database
    const players = await db.select()
      .from(playersTable)
      .where(eq(playersTable.user_id, result.user.id))
      .execute();

    expect(players).toHaveLength(1);
    expect(players[0].user_id).toEqual(result.user.id);
    expect(players[0].email).toEqual('player@test.com');
    expect(players[0].name).toEqual('');
    expect(players[0].created_at).toBeInstanceOf(Date);
  });

  it('should not create player profile for admin role', async () => {
    const result = await registerUser(adminInput);

    // Query player profile from database
    const players = await db.select()
      .from(playersTable)
      .where(eq(playersTable.user_id, result.user.id))
      .execute();

    expect(players).toHaveLength(0);
  });

  it('should reject duplicate email registration', async () => {
    // Register first user
    await registerUser(playerInput);

    // Try to register same email again
    await expect(registerUser(playerInput)).rejects.toThrow(/already exists/i);
  });

  it('should reject duplicate email across different roles', async () => {
    // Register as player
    await registerUser(playerInput);

    // Try to register same email as admin
    const duplicateAdminInput: RegisterInput = {
      email: 'player@test.com',
      password: 'differentpassword',
      role: 'admin'
    };

    await expect(registerUser(duplicateAdminInput)).rejects.toThrow(/already exists/i);
  });
});
