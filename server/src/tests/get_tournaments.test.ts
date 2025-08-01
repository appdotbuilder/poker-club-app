
import { afterEach, beforeEach, describe, expect, it } from 'bun:test';
import { resetDB, createDB } from '../helpers';
import { db } from '../db';
import { tournamentsTable } from '../db/schema';
import { getTournaments } from '../handlers/get_tournaments';

describe('getTournaments', () => {
  beforeEach(createDB);
  afterEach(resetDB);

  it('should return empty array when no tournaments exist', async () => {
    const result = await getTournaments();
    
    expect(result).toEqual([]);
  });

  it('should return all tournaments', async () => {
    // Create test tournaments
    await db.insert(tournamentsTable).values([
      {
        name: 'Spring Championship',
        date: new Date('2024-03-15'),
        guaranteed_prize: '5000.00',
        image_url: 'https://example.com/spring.jpg'
      },
      {
        name: 'Summer Open',
        date: new Date('2024-06-20'),
        guaranteed_prize: '7500.50',
        image_url: null
      }
    ]).execute();

    const result = await getTournaments();

    expect(result).toHaveLength(2);
    
    // Verify first tournament
    expect(result[0].name).toEqual('Spring Championship');
    expect(result[0].date).toBeInstanceOf(Date);
    expect(result[0].guaranteed_prize).toEqual(5000.00);
    expect(typeof result[0].guaranteed_prize).toBe('number');
    expect(result[0].image_url).toEqual('https://example.com/spring.jpg');
    expect(result[0].champion_id).toBeNull();
    expect(result[0].id).toBeDefined();
    expect(result[0].created_at).toBeInstanceOf(Date);
    expect(result[0].updated_at).toBeInstanceOf(Date);

    // Verify second tournament
    expect(result[1].name).toEqual('Summer Open');
    expect(result[1].guaranteed_prize).toEqual(7500.50);
    expect(typeof result[1].guaranteed_prize).toBe('number');
    expect(result[1].image_url).toBeNull();
  });

  it('should handle tournaments with different guaranteed prizes correctly', async () => {
    // Create tournaments with various prize amounts
    await db.insert(tournamentsTable).values([
      {
        name: 'Low Stakes',
        date: new Date('2024-04-01'),
        guaranteed_prize: '100.25',
        image_url: null
      },
      {
        name: 'High Stakes',
        date: new Date('2024-04-02'),
        guaranteed_prize: '50000.99',
        image_url: null
      }
    ]).execute();

    const result = await getTournaments();

    expect(result).toHaveLength(2);
    expect(result[0].guaranteed_prize).toEqual(100.25);
    expect(result[1].guaranteed_prize).toEqual(50000.99);
    
    // Verify all prizes are numbers
    result.forEach(tournament => {
      expect(typeof tournament.guaranteed_prize).toBe('number');
    });
  });
});
