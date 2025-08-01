
import { afterEach, beforeEach, describe, expect, it } from 'bun:test';
import { resetDB, createDB } from '../helpers';
import { db } from '../db';
import { usersTable, playersTable } from '../db/schema';
import { getPlayers } from '../handlers/get_players';

describe('getPlayers', () => {
  beforeEach(createDB);
  afterEach(resetDB);

  it('should return empty array when no players exist', async () => {
    const result = await getPlayers();
    expect(result).toEqual([]);
  });

  it('should return all players', async () => {
    // Create test users first
    const userResults = await db.insert(usersTable)
      .values([
        {
          email: 'player1@example.com',
          password_hash: 'hash1',
          role: 'player'
        },
        {
          email: 'player2@example.com',
          password_hash: 'hash2',
          role: 'player'
        }
      ])
      .returning()
      .execute();

    // Create test players
    await db.insert(playersTable)
      .values([
        {
          user_id: userResults[0].id,
          name: 'John Doe',
          photo_url: 'https://example.com/photo1.jpg',
          phone: '555-0001',
          email: 'player1@example.com',
          state: 'California',
          city: 'Los Angeles'
        },
        {
          user_id: userResults[1].id,
          name: 'Jane Smith',
          photo_url: null,
          phone: null,
          email: 'player2@example.com',
          state: 'Texas',
          city: 'Houston'
        }
      ])
      .execute();

    const result = await getPlayers();

    expect(result).toHaveLength(2);
    
    // Verify first player
    const player1 = result.find(p => p.name === 'John Doe');
    expect(player1).toBeDefined();
    expect(player1!.user_id).toEqual(userResults[0].id);
    expect(player1!.name).toEqual('John Doe');
    expect(player1!.photo_url).toEqual('https://example.com/photo1.jpg');
    expect(player1!.phone).toEqual('555-0001');
    expect(player1!.email).toEqual('player1@example.com');
    expect(player1!.state).toEqual('California');
    expect(player1!.city).toEqual('Los Angeles');
    expect(player1!.id).toBeDefined();
    expect(player1!.created_at).toBeInstanceOf(Date);
    expect(player1!.updated_at).toBeInstanceOf(Date);

    // Verify second player
    const player2 = result.find(p => p.name === 'Jane Smith');
    expect(player2).toBeDefined();
    expect(player2!.user_id).toEqual(userResults[1].id);
    expect(player2!.name).toEqual('Jane Smith');
    expect(player2!.photo_url).toBeNull();
    expect(player2!.phone).toBeNull();
    expect(player2!.email).toEqual('player2@example.com');
    expect(player2!.state).toEqual('Texas');
    expect(player2!.city).toEqual('Houston');
    expect(player2!.id).toBeDefined();
    expect(player2!.created_at).toBeInstanceOf(Date);
    expect(player2!.updated_at).toBeInstanceOf(Date);
  });

  it('should handle players with all nullable fields as null', async () => {
    // Create test user
    const userResult = await db.insert(usersTable)
      .values({
        email: 'minimal@example.com',
        password_hash: 'hash',
        role: 'player'
      })
      .returning()
      .execute();

    // Create minimal player with all optional fields as null
    await db.insert(playersTable)
      .values({
        user_id: userResult[0].id,
        name: 'Minimal Player',
        photo_url: null,
        phone: null,
        email: 'minimal@example.com',
        state: null,
        city: null
      })
      .execute();

    const result = await getPlayers();

    expect(result).toHaveLength(1);
    expect(result[0].name).toEqual('Minimal Player');
    expect(result[0].photo_url).toBeNull();
    expect(result[0].phone).toBeNull();
    expect(result[0].state).toBeNull();
    expect(result[0].city).toBeNull();
    expect(result[0].email).toEqual('minimal@example.com');
  });
});
