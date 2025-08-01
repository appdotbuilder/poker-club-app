
import { afterEach, beforeEach, describe, expect, it } from 'bun:test';
import { resetDB, createDB } from '../helpers';
import { db } from '../db';
import { tournamentsTable, playersTable, usersTable } from '../db/schema';
import { type UpdateTournamentInput, type CreatePlayerInput } from '../schema';
import { updateTournament } from '../handlers/update_tournament';
import { eq } from 'drizzle-orm';

describe('updateTournament', () => {
  beforeEach(createDB);
  afterEach(resetDB);

  let tournamentId: number;
  let playerId: number;

  beforeEach(async () => {
    // Create a user first
    const userResult = await db.insert(usersTable)
      .values({
        email: 'test@example.com',
        password_hash: 'hashed_password',
        role: 'player'
      })
      .returning()
      .execute();

    // Create a player
    const playerResult = await db.insert(playersTable)
      .values({
        user_id: userResult[0].id,
        name: 'Test Player',
        phone: '1234567890',
        email: 'player@example.com',
        state: 'CA',
        city: 'Los Angeles'
      })
      .returning()
      .execute();

    playerId = playerResult[0].id;

    // Create a tournament
    const tournamentResult = await db.insert(tournamentsTable)
      .values({
        name: 'Original Tournament',
        date: new Date('2024-12-01'),
        guaranteed_prize: '1000.00',
        image_url: 'original.jpg'
      })
      .returning()
      .execute();

    tournamentId = tournamentResult[0].id;
  });

  it('should update tournament name', async () => {
    const input: UpdateTournamentInput = {
      id: tournamentId,
      name: 'Updated Tournament Name'
    };

    const result = await updateTournament(input);

    expect(result.id).toEqual(tournamentId);
    expect(result.name).toEqual('Updated Tournament Name');
    expect(result.guaranteed_prize).toEqual(1000); // Should remain unchanged
    expect(result.updated_at).toBeInstanceOf(Date);
  });

  it('should update tournament date and prize', async () => {
    const newDate = new Date('2024-12-15');
    const input: UpdateTournamentInput = {
      id: tournamentId,
      date: newDate,
      guaranteed_prize: 2500.50
    };

    const result = await updateTournament(input);

    expect(result.id).toEqual(tournamentId);
    expect(result.date).toEqual(newDate);
    expect(result.guaranteed_prize).toEqual(2500.50);
    expect(typeof result.guaranteed_prize).toEqual('number');
    expect(result.name).toEqual('Original Tournament'); // Should remain unchanged
  });

  it('should update tournament champion', async () => {
    const input: UpdateTournamentInput = {
      id: tournamentId,
      champion_id: playerId
    };

    const result = await updateTournament(input);

    expect(result.id).toEqual(tournamentId);
    expect(result.champion_id).toEqual(playerId);
    expect(result.name).toEqual('Original Tournament'); // Should remain unchanged
  });

  it('should update image_url including null value', async () => {
    const input: UpdateTournamentInput = {
      id: tournamentId,
      image_url: null
    };

    const result = await updateTournament(input);

    expect(result.id).toEqual(tournamentId);
    expect(result.image_url).toBeNull();
  });

  it('should update multiple fields at once', async () => {
    const newDate = new Date('2024-12-20');
    const input: UpdateTournamentInput = {
      id: tournamentId,
      name: 'Championship Final',
      date: newDate,
      guaranteed_prize: 5000,
      champion_id: playerId,
      image_url: 'championship.jpg'
    };

    const result = await updateTournament(input);

    expect(result.id).toEqual(tournamentId);
    expect(result.name).toEqual('Championship Final');
    expect(result.date).toEqual(newDate);
    expect(result.guaranteed_prize).toEqual(5000);
    expect(result.champion_id).toEqual(playerId);
    expect(result.image_url).toEqual('championship.jpg');
    expect(result.updated_at).toBeInstanceOf(Date);
  });

  it('should save updates to database', async () => {
    const input: UpdateTournamentInput = {
      id: tournamentId,
      name: 'Database Test Tournament',
      guaranteed_prize: 3333.33
    };

    await updateTournament(input);

    const tournaments = await db.select()
      .from(tournamentsTable)
      .where(eq(tournamentsTable.id, tournamentId))
      .execute();

    expect(tournaments).toHaveLength(1);
    expect(tournaments[0].name).toEqual('Database Test Tournament');
    expect(parseFloat(tournaments[0].guaranteed_prize)).toEqual(3333.33);
  });

  it('should throw error for non-existent tournament', async () => {
    const input: UpdateTournamentInput = {
      id: 99999,
      name: 'Non-existent Tournament'
    };

    expect(updateTournament(input)).rejects.toThrow(/tournament.*not found/i);
  });

  it('should throw error for non-existent champion player', async () => {
    const input: UpdateTournamentInput = {
      id: tournamentId,
      champion_id: 99999
    };

    expect(updateTournament(input)).rejects.toThrow(/player.*not found/i);
  });

  it('should allow setting champion_id to null', async () => {
    // First set a champion
    await updateTournament({
      id: tournamentId,
      champion_id: playerId
    });

    // Then clear the champion
    const input: UpdateTournamentInput = {
      id: tournamentId,
      champion_id: null
    };

    const result = await updateTournament(input);

    expect(result.champion_id).toBeNull();
  });
});
