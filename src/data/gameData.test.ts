import { describe, expect, it } from 'vitest';
import { buildGameData } from './gameData';
import { COMMON, META } from '../test/fixtures';

describe('buildGameData', () => {
  const gameData = buildGameData(COMMON, META);

  it('lists expansions and seasons newest first', () => {
    expect(gameData.expansions.map((e) => e.code)).toEqual(['MN', 'TWW']);
    expect(gameData.seasons.map((s) => s.code)).toEqual(['MNS2', 'TWWS3']);
  });

  it("starts on the API's current season, else the newest", () => {
    expect(gameData.defaultSeason).toBe('MNS2');
    expect(buildGameData(COMMON, { ...META, currentSeason: null }).defaultSeason).toBe('MNS2');
    expect(buildGameData(COMMON, { ...META, currentSeason: 'GONE' }).defaultSeason).toBe('MNS2');
  });

  it('finds classes and specs by Blizzard ID', () => {
    expect(gameData.getClass(6)?.name).toBe('Death Knight');
    expect(gameData.getSpec(250)?.name).toBe('Blood');
    expect(gameData.getSpec(999)).toBeUndefined();
  });

  it('names dungeon and raid boss loot sources', () => {
    expect(gameData.getLootSourceName('AOF')).toBe('Altar of Fangs');
    expect(gameData.getLootSourceName({ raid: 'KTX', bossName: 'KITHIX' })).toBe(
      "Kith'ix - Kithix",
    );
  });

  it('falls back to the codes for a loot source it does not know', () => {
    expect(gameData.getLootSourceName('NOPE')).toBe('NOPE');
    expect(gameData.getLootSourceName({ raid: 'R', bossName: 'B' })).toBe('B - R');
  });

  it('builds loot source images from the instance image key', () => {
    expect(gameData.getLootSourceImage('AOF')).toMatch(
      /\/images\/instance-img\/altar_of_fangs\.webp$/,
    );
    expect(gameData.getLootSourceImage({ raid: 'KTX', bossName: 'KITHIX' })).toMatch(
      /\/instance-img\/kithix\.webp$/,
    );
    expect(gameData.getLootSourceImage('NOPE')).toBe('');
  });
});
