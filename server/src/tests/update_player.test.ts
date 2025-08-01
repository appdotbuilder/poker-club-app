
import { afterEach, beforeEach, describe, expect, it } from 'bun:test';
import { resetDB, createDB } from '../helpers';
import { db } from '../db';
import { usersTable, playersTable } from '../db/schema';
import { type UpdatePlayerInput } from '../schema';
import { updatePlayer } from '../handlers/update_player';
import { eq } from 'drizzle-orm';

describe('updatePlayer', () => {
  beforeEach(createDB);
  afterEach(resetDB);

  let testUserId: number;
  let testPlayerId: number;

  beforeEach(async () => {
    // Create prerequisite user
    const userResult = await db.insert(usersTable)
      .values({
        email: 'test@example.com',
        password_hash: 'hashed_password',
        role: 'player'
      })
      .returning()
      .execute();

    testUserId = userResult[0].id;

    // Create test player
    const playerResult = await db.insert(playersTable)
      .values({
        user_id: testUserId,
        name: 'Original Name',
        photo_url: 'original_photo.jpg',
        phone: '555-0001',
        email: 'original@example.com',
        state: 'CA',
        city: 'Los Angeles'
      })
      .returning()
      .execute();

    testPlayerId = playerResult[0].id;
  });

  it('should update player name', async () => {
    const input: UpdatePlayerInput = {
      id: testPlayerId,
      name: 'Updated Name'
    };

    const result = await updatePlayer(input);

    expect(result.id).toEqual(testPlayerId);
    expect(result.name).toEqual('Updated Name');
    expect(result.email).toEqual('original@example.com'); // Unchanged field
    expect(result.updated_at).toBeInstanceOf(Date);
  });

  it('should update multiple fields', async () => {
    const input: UpdatePlayerInput = {
      id: testPlayerId,
      name: 'New Name',
      email: 'new@example.com',
      phone: '555-9999',
      state: 'NY',
      city: 'New York'
    };

    const result = await updatePlayer(input);

    expect(result.name).toEqual('New Name');
    expect(result.email).toEqual('new@example.com');
    expect(result.phone).toEqual('555-9999');
    expect(result.state).toEqual('NY');
    expect(result.city).toEqual('New York');
    expect(result.photo_url).toEqual('original_photo.jpg'); // Unchanged field
  });

  it('should update nullable fields to null', async () => {
    const input: UpdatePlayerInput = {
      id: testPlayerId,
      photo_url: null,
      phone: null,
      state: null,
      city: null
    };

    const result = await updatePlayer(input);

    expect(result.photo_url).toBeNull();
    expect(result.phone).toBeNull();
    expect(result.state).toBeNull();
    expect(result.city).toBeNull();
    expect(result.name).toEqual('Original Name'); // Unchanged field
  });

  it('should persist changes to database', async () => {
    const input: UpdatePlayerInput = {
      id: testPlayerId,
      name: 'Database Test Name',
      email: 'database@test.com'
    };

    await updatePlayer(input);

    // Verify changes in database
    const players = await db.select()
      .from(playersTable)
      .where(eq(playersTable.id, testPlayerId))
      .execute();

    expect(players).toHaveLength(1);
    expect(players[0].name).toEqual('Database Test Name');
    expect(players[0].email).toEqual('database@test.com');
    expect(players[0].updated_at).toBeInstanceOf(Date);
  });

  it('should update updated_at timestamp', async () => {
    // Get original timestamp
    const originalPlayer = await db.select()
      .from(playersTable)
      .where(eq(playersTable.id, testPlayerId))
      .execute();

    const originalTimestamp = originalPlayer[0].updated_at;

    // Wait a bit to ensure timestamp difference
    await new Promise(resolve => setTimeout(resolve, 10));

    const input: UpdatePlayerInput = {
      id: testPlayerId,
      name: 'Timestamp Test'
    };

    const result = await updatePlayer(input);

    expect(result.updated_at).toBeInstanceOf(Date);
    expect(result.updated_at.getTime()).toBeGreaterThan(originalTimestamp.getTime());
  });

  it('should throw error for non-existent player', async () => {
    const input: UpdatePlayerInput = {
      id: 99999,
      name: 'Non-existent Player'
    };

    expect(async () => {
      await updatePlayer(input);
    }).toThrow(/Player with id 99999 not found/);
  });

  it('should handle partial updates correctly', async () => {
    const input: UpdatePlayerInput = {
      id: testPlayerId,
      phone: '555-1234'
    };

    const result = await updatePlayer(input);

    // Only phone should be updated
    expect(result.phone).toEqual('555-1234');
    expect(result.name).toEqual('Original Name');
    expect(result.email).toEqual('original@example.com');
    expect(result.state).toEqual('CA');
    expect(result.city).toEqual('Los Angeles');
    expect(result.photo_url).toEqual('original_photo.jpg');
  });

  it('should return complete player object', async () => {
    const input: UpdatePlayerInput = {
      id: testPlayerId,
      name: 'Complete Test'
    };

    const result = await updatePlayer(input);

    // Verify all expected fields are present
    expect(result.id).toBeDefined();
    expect(result.user_id).toEqual(testUserId);
    expect(result.name).toBeDefined();
    expect(result.email).toBeDefined();
    expect(result.created_at).toBeInstanceOf(Date);
    expect(result.updated_at).toBeInstanceOf(Date);
    
    // Nullable fields should be present (even if null)
    expect('photo_url' in result).toBe(true);
    expect('phone' in result).toBe(true);
    expect('state' in result).toBe(true);
    expect('city' in result).toBe(true);
  });
});
