import { describe, expect, it } from 'vitest';
import { filterItems, TItemFilters } from './filterItems';
import {
  EArmorType,
  EItemSlot,
  EMainStat,
  EOffhandType,
  ESecondaryStat,
  EWeaponType,
} from '../../types/items';
import { ERole } from '../../types/roles';
import { fakeItem, SPECS } from '../../test/fixtures';

let nextId = 1;
const item = (fields: Parameters<typeof fakeItem>[1]) => fakeItem(nextId++, fields);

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
];

const deathKnight = [SPECS.blood, SPECS.frostDk, SPECS.unholy];
const filters = (overrides: Partial<TItemFilters> = {}): TItemFilters => ({
  armorType: EArmorType.PLATE,
  specs: deathKnight,
  selectedSlot: [],
  selectedStats: [],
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
    ]);
  });

  it('narrows weapons and trinkets to the selected spec', () => {
    // Blood uses 2H weapons only and is a tank.
    const result = filterItems(ALL, filters({ specs: [SPECS.blood] }));
    expect(result).toContain(twoHandSword);
    expect(result).toContain(tankTrinket);
    expect(result).not.toContain(oneHandSword);
    expect(result).not.toContain(meleeTrinket);
  });

  it('offers shields only to specs that use them', () => {
    expect(filterItems(ALL, filters({ specs: [SPECS.protWarrior] }))).toContain(shield);
    expect(filterItems(ALL, filters())).not.toContain(shield);
  });

  it('matches armor type and main stat for an agility spec (Havoc)', () => {
    const result = filterItems(
      ALL,
      filters({ armorType: EArmorType.LEATHER, specs: [SPECS.havoc] }),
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
      filters({
        armorType: EArmorType.CLOTH,
        specs: [SPECS.holyPriest],
        selectedSlot: [EItemSlot.HEAD],
      }),
    );
    expect(result).toEqual([clothHelm]);
  });

  it('hides all armor for a class with no known armor type', () => {
    const result = filterItems(ALL, filters({ armorType: undefined }));
    expect(result).not.toContain(plateHelm);
    expect(result).toContain(ring);
  });

  it('treats the weapon slot filter as covering two-handed weapons', () => {
    const result = filterItems(ALL, filters({ selectedSlot: [EItemSlot.MAINHAND] }));
    expect(result).toEqual([twoHandSword, oneHandSword]);
  });

  it('filters by secondary stats', () => {
    const result = filterItems(ALL, filters({ selectedStats: [ESecondaryStat.VERS] }));
    expect(result).toEqual([ring]);
  });
});
