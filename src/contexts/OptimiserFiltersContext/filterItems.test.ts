import { describe, expect, it } from 'vitest';
import { filterItems, TItemFilters } from './filterItems';
import {
  EArmorType,
  EItemSlot,
  EMainStat,
  EOffhandType,
  ESecondaryStat,
  EWeaponType,
  TWowItem,
} from '../../types/items';
import { ECharacterClass, ECharacterSpecName } from '../../types/spec';
import { ESeason } from '../../types/seasons';
import { EDungeon, ERaid, ERaidBoss } from '../../types/lootSources';
import { ERole } from '../../types/roles';

// Fake items with public-looking data. Item IDs are arbitrary.
const base = {
  secondaryStats: [ESecondaryStat.CRIT, ESecondaryStat.HASTE],
  specialEffect: null,
  lootSource: EDungeon.AOF, // a Midnight Season 2 dungeon
};

let nextId = 1;
const item = <T extends Partial<TWowItem>>(fields: T) => {
  const itemId = nextId++;
  return { ...base, name: `Item ${itemId}`, itemId, imgId: String(itemId), ...fields } as TWowItem;
};

const plateHelm = item({ slot: EItemSlot.HEAD, armorType: EArmorType.PLATE });
const leatherHelm = item({ slot: EItemSlot.HEAD, armorType: EArmorType.LEATHER });
const clothHelm = item({ slot: EItemSlot.HEAD, armorType: EArmorType.CLOTH });
const twoHandSword = item({
  slot: EItemSlot.TWOHAND,
  weaponType: EWeaponType.SWORD2H,
  mainStats: [EMainStat.STR],
});
const oneHandSword = item({
  slot: EItemSlot.MAINHAND,
  weaponType: EWeaponType.SWORD1H,
  mainStats: [EMainStat.STR],
});
const agiDagger = item({
  slot: EItemSlot.MAINHAND,
  weaponType: EWeaponType.DAGGER,
  mainStats: [EMainStat.AGI],
});
const shield = item({ slot: EItemSlot.OFFHAND, offhandType: EOffhandType.SHIELD });
const tankTrinket = item({
  slot: EItemSlot.TRINKET,
  roles: [ERole.TANK],
  mainStats: [EMainStat.STR],
});
const meleeTrinket = item({
  slot: EItemSlot.TRINKET,
  roles: [ERole.DPS_MELEE],
  mainStats: [EMainStat.STR],
});
const healerTrinket = item({
  slot: EItemSlot.TRINKET,
  roles: [ERole.HEALER],
  mainStats: [EMainStat.INT],
});
const ring = item({ slot: EItemSlot.FINGER, secondaryStats: [ESecondaryStat.VERS] });
const raidRing = item({
  slot: EItemSlot.FINGER,
  lootSource: { raid: ERaid.KTX, bossName: ERaidBoss.KITHIX },
});
const oldSeasonRing = item({ slot: EItemSlot.FINGER, lootSource: EDungeon.FLOOD });

const ALL = [
  plateHelm,
  leatherHelm,
  clothHelm,
  twoHandSword,
  oneHandSword,
  agiDagger,
  shield,
  tankTrinket,
  meleeTrinket,
  healerTrinket,
  ring,
  raidRing,
  oldSeasonRing,
];

const filters = (overrides: Partial<TItemFilters> = {}): TItemFilters => ({
  selectedClass: ECharacterClass.DEATH_KNIGHT,
  selectedSpec: [],
  selectedSlot: [],
  selectedStats: [],
  selectedSeason: ESeason.MNS2,
  ...overrides,
});

describe('filterItems', () => {
  it('keeps only items a class can use when no spec is selected (Death Knight)', () => {
    // DK: plate, Strength, 1H and 2H weapons across its specs, tank and melee trinkets, no shield.
    expect(filterItems(ALL, filters())).toEqual([
      plateHelm,
      twoHandSword,
      oneHandSword,
      tankTrinket,
      meleeTrinket,
      ring,
      raidRing,
    ]);
  });

  it('narrows weapons and trinkets to the selected spec', () => {
    // Blood DK uses 2H weapons only and is a tank.
    const result = filterItems(ALL, filters({ selectedSpec: [ECharacterSpecName.BLOOD] }));
    expect(result).toContain(twoHandSword);
    expect(result).toContain(tankTrinket);
    expect(result).not.toContain(oneHandSword);
    expect(result).not.toContain(meleeTrinket);
  });

  it('offers shields only to specs that use them', () => {
    const protWarrior = filters({
      selectedClass: ECharacterClass.WARRIOR,
      selectedSpec: [ECharacterSpecName.PROT_W],
    });
    expect(filterItems(ALL, protWarrior)).toContain(shield);
    expect(filterItems(ALL, filters())).not.toContain(shield);
  });

  it('matches armor type and main stat for an agility class (Demon Hunter, Havoc)', () => {
    const result = filterItems(
      ALL,
      filters({
        selectedClass: ECharacterClass.DEMON_HUNTER,
        selectedSpec: [ECharacterSpecName.HAVOC],
      }),
    );
    expect(result).toContain(leatherHelm);
    expect(result).not.toContain(plateHelm);
    // Havoc can wield 1H swords, but this one has Strength only.
    expect(result).not.toContain(oneHandSword);
  });

  it('filters armor by armor type even when the main stat would match', () => {
    // Plate also carries Intellect, so only the armor type check keeps it from a Priest.
    const result = filterItems(
      ALL,
      filters({ selectedClass: ECharacterClass.PRIEST, selectedSlot: [EItemSlot.HEAD] }),
    );
    expect(result).toEqual([clothHelm]);
  });

  it('treats the weapon slot filter as covering two-handed weapons', () => {
    const result = filterItems(ALL, filters({ selectedSlot: [EItemSlot.MAINHAND] }));
    expect(result).toEqual([twoHandSword, oneHandSword]);
  });

  it('filters by secondary stats', () => {
    const result = filterItems(ALL, filters({ selectedStats: [ESecondaryStat.VERS] }));
    expect(result).toEqual([ring]);
  });

  it('keeps only loot from the selected season (dungeons and raids)', () => {
    const result = filterItems(ALL, filters({ selectedSlot: [EItemSlot.FINGER] }));
    expect(result).toEqual([ring, raidRing]);
    expect(
      filterItems(
        ALL,
        filters({ selectedSeason: ESeason.TWWS3, selectedSlot: [EItemSlot.FINGER] }),
      ),
    ).toEqual([oldSeasonRing]);
  });
});
