
import { afterEach, beforeEach, describe, expect, it } from 'bun:test';
import { resetDB, createDB } from '../helpers';
import { db } from '../db';
import { usersTable, playersTable, tournamentsTable, tournamentRegistrationsTable } from '../db/schema';
import { getTournamentRegistrations } from '../handlers/get_tournament_registrations';

describe('getTournamentRegistrations', () => {
  beforeEach(createDB);
  afterEach(resetDB);

  it('should return empty array when tournament has no registrations', async () => {
    // Create tournament without registrations
    const tournament = await db.insert(tournamentsTable)
      .values({
        name: 'Test Tournament',
        date: new Date('2024-12-01'),
        guaranteed_prize: '1000.00'
      })
      .returning()
      .execute();

    const result = await getTournamentRegistrations(tournament[0].id);

    expect(result).toEqual([]);
  });

  it('should return all registrations for a tournament', async () => {
    // Create users and players
    const user1 = await db.insert(usersTable)
      .values({
        email: 'player1@test.com',
        password_hash: 'hash1',
        role: 'player'
      })
      .returning()
      .execute();

    const user2 = await db.insert(usersTable)
      .values({
        email: 'player2@test.com',
        password_hash: 'hash2',
        role: 'player'
      })
      .returning()
      .execute();

    const player1 = await db.insert(playersTable)
      .values({
        user_id: user1[0].id,
        name: 'Player One',
        email: 'player1@test.com'
      })
      .returning()
      .execute();

    const player2 = await db.insert(playersTable)
      .values({
        user_id: user2[0].id,
        name: 'Player Two',
        email: 'player2@test.com'
      })
      .returning()
      .execute();

    // Create tournament
    const tournament = await db.insert(tournamentsTable)
      .values({
        name: 'Test Tournament',
        date: new Date('2024-12-01'),
        guaranteed_prize: '1000.00'
      })
      .returning()
      .execute();

    // Create registrations
    const registration1 = await db.insert(tournamentRegistrationsTable)
      .values({
        tournament_id: tournament[0].id,
        player_id: player1[0].id
      })
      .returning()
      .execute();

    const registration2 = await db.insert(tournamentRegistrationsTable)
      .values({
        tournament_id: tournament[0].id,
        player_id: player2[0].id
      })
      .returning()
      .execute();

    const result = await getTournamentRegistrations(tournament[0].id);

    expect(result).toHaveLength(2);
    expect(result[0].tournament_id).toEqual(tournament[0].id);
    expect(result[0].player_id).toEqual(player1[0].id);
    expect(result[0].registered_at).toBeInstanceOf(Date);
    expect(result[1].tournament_id).toEqual(tournament[0].id);
    expect(result[1].player_id).toEqual(player2[0].id);
    expect(result[1].registered_at).toBeInstanceOf(Date);
  });

  it('should only return registrations for the specified tournament', async () => {
    // Create user and player
    const user = await db.insert(usersTable)
      .values({
        email: 'player@test.com',
        password_hash: 'hash',
        role: 'player'
      })
      .returning()
      .execute();

    const player = await db.insert(playersTable)
      .values({
        user_id: user[0].id,
        name: 'Test Player',
        email: 'player@test.com'
      })
      .returning()
      .execute();

    // Create two tournaments
    const tournament1 = await db.insert(tournamentsTable)
      .values({
        name: 'Tournament 1',
        date: new Date('2024-12-01'),
        guaranteed_prize: '1000.00'
      })
      .returning()
      .execute();

    const tournament2 = await db.insert(tournamentsTable)
      .values({
        name: 'Tournament 2',
        date: new Date('2024-12-02'),
        guaranteed_prize: '2000.00'
      })
      .returning()
      .execute();

    // Register player for both tournaments
    await db.insert(tournamentRegistrationsTable)
      .values({
        tournament_id: tournament1[0].id,
        player_id: player[0].id
      })
      .execute();

    await db.insert(tournamentRegistrationsTable)
      .values({
        tournament_id: tournament2[0].id,
        player_id: player[0].id
      })
      .execute();

    // Get registrations for tournament1 only
    const result = await getTournamentRegistrations(tournament1[0].id);

    expect(result).toHaveLength(1);
    expect(result[0].tournament_id).toEqual(tournament1[0].id);
    expect(result[0].player_id).toEqual(player[0].id);
  });

  it('should return empty array for non-existent tournament', async () => {
    const result = await getTournamentRegistrations(999);

    expect(result).toEqual([]);
  });
});
