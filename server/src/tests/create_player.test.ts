
import { afterEach, beforeEach, describe, expect, it } from 'bun:test';
import { resetDB, createDB } from '../helpers';
import { db } from '../db';
import { playersTable, usersTable } from '../db/schema';
import { type CreatePlayerInput } from '../schema';
import { createPlayer } from '../handlers/create_player';
import { eq } from 'drizzle-orm';

const testInput: CreatePlayerInput = {
  name: 'John Doe',
  photo_url: 'https://example.com/photo.jpg',
  phone: '+1234567890',
  email: 'john.doe@example.com',
  state: 'California',
  city: 'Los Angeles'
};

describe('createPlayer', () => {
  beforeEach(createDB);
  afterEach(resetDB);

  it('should create a player with all fields', async () => {
    const result = await createPlayer(testInput);

    expect(result.name).toEqual('John Doe');
    expect(result.photo_url).toEqual('https://example.com/photo.jpg');
    expect(result.phone).toEqual('+1234567890');
    expect(result.email).toEqual('john.doe@example.com');
    expect(result.state).toEqual('California');
    expect(result.city).toEqual('Los Angeles');
    expect(result.id).toBeDefined();
    expect(result.user_id).toBeDefined();
    expect(result.created_at).toBeInstanceOf(Date);
    expect(result.updated_at).toBeInstanceOf(Date);
  });

  it('should create a player with nullable fields as null', async () => {
    const inputWithNulls: CreatePlayerInput = {
      name: 'Jane Doe',
      photo_url: null,
      phone: null,
      email: 'jane.doe@example.com',
      state: null,
      city: null
    };

    const result = await createPlayer(inputWithNulls);

    expect(result.name).toEqual('Jane Doe');
    expect(result.photo_url).toBeNull();
    expect(result.phone).toBeNull();
    expect(result.email).toEqual('jane.doe@example.com');
    expect(result.state).toBeNull();
    expect(result.city).toBeNull();
    expect(result.id).toBeDefined();
    expect(result.user_id).toBeDefined();
  });

  it('should save player to database', async () => {
    const result = await createPlayer(testInput);

    const players = await db.select()
      .from(playersTable)
      .where(eq(playersTable.id, result.id))
      .execute();

    expect(players).toHaveLength(1);
    expect(players[0].name).toEqual('John Doe');
    expect(players[0].email).toEqual('john.doe@example.com');
    expect(players[0].user_id).toEqual(result.user_id);
    expect(players[0].created_at).toBeInstanceOf(Date);
    expect(players[0].updated_at).toBeInstanceOf(Date);
  });

  it('should create associated user account', async () => {
    const result = await createPlayer(testInput);

    const users = await db.select()
      .from(usersTable)
      .where(eq(usersTable.id, result.user_id))
      .execute();

    expect(users).toHaveLength(1);
    expect(users[0].email).toEqual('john.doe@example.com');
    expect(users[0].role).toEqual('player');
    expect(users[0].password_hash).toBeDefined();
    expect(users[0].created_at).toBeInstanceOf(Date);
    expect(users[0].updated_at).toBeInstanceOf(Date);
  });

  it('should prevent duplicate email addresses', async () => {
    await createPlayer(testInput);

    const duplicateInput: CreatePlayerInput = {
      ...testInput,
      name: 'Different Name'
    };

    await expect(createPlayer(duplicateInput)).rejects.toThrow(/duplicate key value/i);
  });

  it('should handle empty optional fields', async () => {
    const minimalInput: CreatePlayerInput = {
      name: 'Minimal Player',
      photo_url: null,
      phone: null,
      email: 'minimal@example.com',
      state: null,
      city: null
    };

    const result = await createPlayer(minimalInput);

    expect(result.name).toEqual('Minimal Player');
    expect(result.email).toEqual('minimal@example.com');
    expect(result.photo_url).toBeNull();
    expect(result.phone).toBeNull();
    expect(result.state).toBeNull();
    expect(result.city).toBeNull();
    expect(result.id).toBeDefined();
    expect(result.user_id).toBeDefined();
  });
});
