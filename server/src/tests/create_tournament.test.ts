
import { afterEach, beforeEach, describe, expect, it } from 'bun:test';
import { resetDB, createDB } from '../helpers';
import { db } from '../db';
import { tournamentsTable } from '../db/schema';
import { type CreateTournamentInput } from '../schema';
import { createTournament } from '../handlers/create_tournament';
import { eq } from 'drizzle-orm';

// Test input with all required fields
const testInput: CreateTournamentInput = {
  name: 'Test Tournament',
  date: new Date('2024-12-31T10:00:00Z'),
  guaranteed_prize: 1000.50,
  image_url: 'https://example.com/tournament.jpg'
};

const testInputWithNullImage: CreateTournamentInput = {
  name: 'Test Tournament No Image',
  date: new Date('2024-12-25T14:30:00Z'),
  guaranteed_prize: 500.00,
  image_url: null
};

describe('createTournament', () => {
  beforeEach(createDB);
  afterEach(resetDB);

  it('should create a tournament with all fields', async () => {
    const result = await createTournament(testInput);

    // Basic field validation
    expect(result.name).toEqual('Test Tournament');
    expect(result.date).toEqual(testInput.date);
    expect(result.guaranteed_prize).toEqual(1000.50);
    expect(typeof result.guaranteed_prize).toBe('number');
    expect(result.image_url).toEqual('https://example.com/tournament.jpg');
    expect(result.champion_id).toBeNull();
    expect(result.id).toBeDefined();
    expect(result.created_at).toBeInstanceOf(Date);
    expect(result.updated_at).toBeInstanceOf(Date);
  });

  it('should create a tournament with null image_url', async () => {
    const result = await createTournament(testInputWithNullImage);

    expect(result.name).toEqual('Test Tournament No Image');
    expect(result.date).toEqual(testInputWithNullImage.date);
    expect(result.guaranteed_prize).toEqual(500.00);
    expect(typeof result.guaranteed_prize).toBe('number');
    expect(result.image_url).toBeNull();
    expect(result.champion_id).toBeNull();
  });

  it('should save tournament to database', async () => {
    const result = await createTournament(testInput);

    // Query using proper drizzle syntax
    const tournaments = await db.select()
      .from(tournamentsTable)
      .where(eq(tournamentsTable.id, result.id))
      .execute();

    expect(tournaments).toHaveLength(1);
    expect(tournaments[0].name).toEqual('Test Tournament');
    expect(tournaments[0].date).toEqual(testInput.date);
    expect(parseFloat(tournaments[0].guaranteed_prize)).toEqual(1000.50);
    expect(tournaments[0].image_url).toEqual('https://example.com/tournament.jpg');
    expect(tournaments[0].champion_id).toBeNull();
    expect(tournaments[0].created_at).toBeInstanceOf(Date);
    expect(tournaments[0].updated_at).toBeInstanceOf(Date);
  });

  it('should handle different guaranteed prize amounts', async () => {
    const inputWithLargePrize: CreateTournamentInput = {
      name: 'Big Prize Tournament',
      date: new Date('2025-01-15T12:00:00Z'),
      guaranteed_prize: 99999.99,
      image_url: null
    };

    const result = await createTournament(inputWithLargePrize);

    expect(result.guaranteed_prize).toEqual(99999.99);
    expect(typeof result.guaranteed_prize).toBe('number');

    // Verify in database
    const tournaments = await db.select()
      .from(tournamentsTable)
      .where(eq(tournamentsTable.id, result.id))
      .execute();

    expect(parseFloat(tournaments[0].guaranteed_prize)).toEqual(99999.99);
  });
});
