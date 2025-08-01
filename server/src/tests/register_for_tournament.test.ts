
import { afterEach, beforeEach, describe, expect, it } from 'bun:test';
import { resetDB, createDB } from '../helpers';
import { db } from '../db';
import { usersTable, playersTable, tournamentsTable, tournamentRegistrationsTable } from '../db/schema';
import { type RegisterForTournamentInput } from '../schema';
import { registerForTournament } from '../handlers/register_for_tournament';
import { eq, and } from 'drizzle-orm';

describe('registerForTournament', () => {
  beforeEach(createDB);
  afterEach(resetDB);

  let userId: number;
  let playerId: number;
  let tournamentId: number;
  let testInput: RegisterForTournamentInput;

  beforeEach(async () => {
    // Create test user
    const userResult = await db.insert(usersTable)
      .values({
        email: 'test@example.com',
        password_hash: 'hashed_password',
        role: 'player'
      })
      .returning()
      .execute();
    userId = userResult[0].id;

    // Create test player
    const playerResult = await db.insert(playersTable)
      .values({
        user_id: userId,
        name: 'Test Player',
        photo_url: null,
        phone: '123-456-7890',
        email: 'test@example.com',
        state: 'CA',
        city: 'Los Angeles'
      })
      .returning()
      .execute();
    playerId = playerResult[0].id;

    // Create test tournament
    const tournamentResult = await db.insert(tournamentsTable)
      .values({
        name: 'Test Tournament',
        date: new Date('2024-12-31'),
        guaranteed_prize: '1000.00',
        image_url: null,
        champion_id: null
      })
      .returning()
      .execute();
    tournamentId = tournamentResult[0].id;

    testInput = {
      tournament_id: tournamentId,
      player_id: playerId
    };
  });

  it('should register a player for a tournament', async () => {
    const result = await registerForTournament(testInput);

    expect(result.tournament_id).toEqual(tournamentId);
    expect(result.player_id).toEqual(playerId);
    expect(result.id).toBeDefined();
    expect(result.registered_at).toBeInstanceOf(Date);
  });

  it('should save registration to database', async () => {
    const result = await registerForTournament(testInput);

    const registrations = await db.select()
      .from(tournamentRegistrationsTable)
      .where(eq(tournamentRegistrationsTable.id, result.id))
      .execute();

    expect(registrations).toHaveLength(1);
    expect(registrations[0].tournament_id).toEqual(tournamentId);
    expect(registrations[0].player_id).toEqual(playerId);
    expect(registrations[0].registered_at).toBeInstanceOf(Date);
  });

  it('should throw error for non-existent tournament', async () => {
    const invalidInput = {
      tournament_id: 99999,
      player_id: playerId
    };

    await expect(registerForTournament(invalidInput)).rejects.toThrow(/tournament not found/i);
  });

  it('should throw error for non-existent player', async () => {
    const invalidInput = {
      tournament_id: tournamentId,
      player_id: 99999
    };

    await expect(registerForTournament(invalidInput)).rejects.toThrow(/player not found/i);
  });

  it('should prevent duplicate registrations', async () => {
    // Register player first time
    await registerForTournament(testInput);

    // Try to register same player again
    await expect(registerForTournament(testInput)).rejects.toThrow(/already registered/i);
  });

  it('should allow same player to register for different tournaments', async () => {
    // Create second tournament
    const secondTournamentResult = await db.insert(tournamentsTable)
      .values({
        name: 'Second Tournament',
        date: new Date('2025-01-15'),
        guaranteed_prize: '2000.00',
        image_url: null,
        champion_id: null
      })
      .returning()
      .execute();

    // Register for first tournament
    await registerForTournament(testInput);

    // Register for second tournament - should succeed
    const secondInput = {
      tournament_id: secondTournamentResult[0].id,
      player_id: playerId
    };

    const result = await registerForTournament(secondInput);
    expect(result.tournament_id).toEqual(secondTournamentResult[0].id);
    expect(result.player_id).toEqual(playerId);
  });

  it('should allow different players to register for same tournament', async () => {
    // Create second player
    const secondPlayerResult = await db.insert(playersTable)
      .values({
        user_id: userId,
        name: 'Second Player',
        photo_url: null,
        phone: '987-654-3210',
        email: 'second@example.com',
        state: 'NY',
        city: 'New York'
      })
      .returning()
      .execute();

    // Register first player
    await registerForTournament(testInput);

    // Register second player for same tournament - should succeed
    const secondInput = {
      tournament_id: tournamentId,
      player_id: secondPlayerResult[0].id
    };

    const result = await registerForTournament(secondInput);
    expect(result.tournament_id).toEqual(tournamentId);
    expect(result.player_id).toEqual(secondPlayerResult[0].id);
  });
});
