// Lookups built once from the common data file, so components don't search
// arrays on every render. Pure, so it's unit-tested without React.
import type { TSnapshotCommon, TSnapshotMeta } from '../api/snapshot';
import type { TApiExpansion, TApiInstance, TApiSeasonDetail } from '../api/types';
import { isRaidBossSource, type TLootSource } from '../types/items';
import type { TCharacterClass, TCharacterSpec } from '../types/spec';
import { instanceImageUrl } from '../utils/images';

export type TGameData = {
  /** Newest first. */
  expansions: TApiExpansion[];
  /** Newest first. */
  seasons: TApiSeasonDetail[];
  classes: TCharacterClass[];
  /** The season to show first: the API's current season, else the newest. */
  defaultSeason: string;
  getSeason: (code: string) => TApiSeasonDetail | undefined;
  getClass: (blizzardClassId: number) => TCharacterClass | undefined;
  getSpec: (blizzardSpecId: number) => TCharacterSpec | undefined;
  getLootSourceName: (lootSource: TLootSource) => string;
  getLootSourceImage: (lootSource: TLootSource) => string;
};

export const buildGameData = (common: TSnapshotCommon, meta: TSnapshotMeta): TGameData => {
  // The API lists expansions and seasons oldest first; the selector shows
  // the newest on top.
  const expansions = [...common.expansions].reverse();
  const seasons = [...common.seasons].reverse();

  const seasonsByCode = new Map(seasons.map((season) => [season.code, season]));
  const classesById = new Map(common.classes.map((c) => [c.blizzardClassId, c]));
  const specsById = new Map(
    common.classes.flatMap((c) => c.specs).map((spec) => [spec.blizzardSpecId, spec]),
  );
  // An instance can appear in several seasons (returning dungeons) with the
  // same data, so keying by code is safe.
  const instancesByCode = new Map<string, TApiInstance>(
    seasons.flatMap((season) => season.instances).map((instance) => [instance.code, instance]),
  );

  const getLootSourceName = (lootSource: TLootSource) => {
    if (isRaidBossSource(lootSource)) {
      const raid = instancesByCode.get(lootSource.raid);
      const boss = raid?.bosses.find((b) => b.code === lootSource.bossName);
      return `${boss?.name ?? lootSource.bossName} - ${raid?.name ?? lootSource.raid}`;
    }
    return instancesByCode.get(lootSource)?.name ?? lootSource;
  };

  const getLootSourceImage = (lootSource: TLootSource) => {
    const code = isRaidBossSource(lootSource) ? lootSource.raid : lootSource;
    return instanceImageUrl(instancesByCode.get(code)?.imageKey);
  };

  const currentSeason = meta.currentSeason;
  const defaultSeason =
    currentSeason && seasonsByCode.has(currentSeason) ? currentSeason : (seasons[0]?.code ?? '');

  return {
    expansions,
    seasons,
    classes: common.classes,
    defaultSeason,
    getSeason: (code) => seasonsByCode.get(code),
    getClass: (id) => classesById.get(id),
    getSpec: (id) => specsById.get(id),
    getLootSourceName,
    getLootSourceImage,
  };
};
