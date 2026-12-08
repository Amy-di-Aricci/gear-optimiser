// Small fake game data for tests, in the shapes of the data files.
// Item IDs are made up; names and codes are public game data.
import type { TSnapshotCommon, TSnapshotMeta } from '../api/snapshot';
import type { TCharacterSpec } from '../types/spec';
import type { TWowItem } from '../types/items';

export const spec = (
  blizzardSpecId: number,
  fields: Omit<TCharacterSpec, 'blizzardSpecId' | 'offhandTypes'> &
    Partial<Pick<TCharacterSpec, 'offhandTypes'>>,
): TCharacterSpec => ({ blizzardSpecId, offhandTypes: [], ...fields });

export const SPECS = {
  blood: spec(250, {
    name: 'Blood',
    role: 'TANK',
    mainStat: 'STR',
    weaponTypes: ['AXE2H', 'MACE2H', 'SWORD2H', 'POLEARM'],
  }),
  frostDk: spec(251, {
    name: 'Frost',
    role: 'DPS_MELEE',
    mainStat: 'STR',
    weaponTypes: ['AXE1H', 'SWORD1H', 'MACE1H'],
  }),
  unholy: spec(252, {
    name: 'Unholy',
    role: 'DPS_MELEE',
    mainStat: 'STR',
    weaponTypes: ['AXE2H', 'MACE2H', 'SWORD2H', 'POLEARM'],
  }),
  protWarrior: spec(73, {
    name: 'Protection',
    role: 'TANK',
    mainStat: 'STR',
    weaponTypes: ['SWORD1H', 'AXE1H', 'MACE1H'],
    offhandTypes: ['SHIELD'],
  }),
  havoc: spec(577, {
    name: 'Havoc',
    role: 'DPS_MELEE',
    mainStat: 'AGI',
    weaponTypes: ['WARGLAIVE', 'SWORD1H', 'AXE1H', 'FIST'],
  }),
  holyPriest: spec(257, {
    name: 'Holy',
    role: 'HEALER',
    mainStat: 'INT',
    weaponTypes: ['MACE1H', 'STAFF', 'WAND'],
    offhandTypes: ['OFFHAND'],
  }),
};

const season = (code: string, expansion: string, shortName: string) => ({
  code,
  expansion,
  shortName,
  tierName: `${shortName} tier`,
  imageKey: code.toLowerCase(),
  startsAt: null,
  endsAt: null,
  isCurrent: false,
  status: 'ACTIVE' as const,
});

export const COMMON: TSnapshotCommon = {
  // Oldest first, like the API.
  expansions: [
    { code: 'TWW', name: 'The War Within', imageKey: null, slimImageKey: null, maxLevel: 80 },
    { code: 'MN', name: 'Midnight', imageKey: null, slimImageKey: null, maxLevel: 90 },
  ],
  seasons: [
    {
      ...season('TWWS3', 'TWW', 'Season 3'),
      instances: [
        {
          code: 'FLOOD',
          type: 'DUNGEON',
          name: 'Operation: Floodgate',
          shortName: null,
          imageKey: 'floodgate',
          bosses: [],
        },
      ],
    },
    {
      ...season('MNS2', 'MN', 'Season 2'),
      instances: [
        {
          code: 'AOF',
          type: 'DUNGEON',
          name: 'Altar of Fangs',
          shortName: null,
          imageKey: 'altar_of_fangs',
          bosses: [],
        },
        {
          code: 'KTX',
          type: 'RAID',
          name: 'Kithix',
          shortName: null,
          imageKey: 'kithix',
          bosses: [{ code: 'KITHIX', name: "Kith'ix" }],
        },
      ],
    },
  ],
  classes: [
    { blizzardClassId: 1, name: 'Warrior', specs: [SPECS.protWarrior] },
    { blizzardClassId: 5, name: 'Priest', specs: [SPECS.holyPriest] },
    { blizzardClassId: 6, name: 'Death Knight', specs: [SPECS.blood, SPECS.frostDk, SPECS.unholy] },
    { blizzardClassId: 12, name: 'Demon Hunter', specs: [SPECS.havoc] },
  ],
};

export const META: TSnapshotMeta = {
  dataVersion: 1,
  currentSeason: 'MNS2',
  generatedAt: '2026-12-08T00:00:00.000Z',
  files: {
    common: 'common.test.json',
    seasons: { TWWS3: 'seasons/TWWS3.test.json', MNS2: 'seasons/MNS2.test.json' },
  },
};

export const fakeItem = (itemId: number, fields: Partial<TWowItem>): TWowItem =>
  ({
    name: `Item ${itemId}`,
    itemId,
    imgId: String(itemId),
    secondaryStats: ['CRIT', 'HASTE'],
    specialEffect: null,
    lootSource: 'AOF',
    ...fields,
  }) as TWowItem;
