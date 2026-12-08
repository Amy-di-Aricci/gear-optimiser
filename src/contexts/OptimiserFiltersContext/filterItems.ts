import { ECharacterClass, ECharacterSpecName } from '../../types/spec';
import {
  EItemSlot,
  ESecondaryStat,
  isWowItemArmor,
  isWowItemOffhand,
  isWowItemTrinket,
  isWowItemWeapon,
  TWowItem,
} from '../../types/items';
import { hasSelectedRoles, hasSelectedSecondaryStats } from '../../components/ItemTable/utils';
import { ALL_SPECS } from '../../globals/specs';
import { classToArmorType, getAllClassSpecs, getItemMainStats } from '../../utils/mappers';
import { TLootSource, TRaidBoss } from '../../types/lootSources';
import { ESeason } from '../../types/seasons';
import { SEASON_DUNGEONS_LOOKUP, SEASON_RAIDS_LOOKUP } from '../../globals/seasons';

export type TItemFilters = {
  selectedClass: ECharacterClass;
  /** Empty means every spec of the selected class. */
  selectedSpec: ECharacterSpecName[];
  /** Empty means every slot. */
  selectedSlot: EItemSlot[];
  /** Empty (or all four) means any secondary stats. */
  selectedStats: ESecondaryStat[];
  selectedSeason: ESeason;
};

/**
 * Returns the items the selected class/specs can use, from the selected
 * season's loot sources. Pure: no React, so it can be unit-tested directly.
 */
export const filterItems = (
  items: TWowItem[],
  { selectedClass, selectedSpec, selectedSlot, selectedStats, selectedSeason }: TItemFilters,
): TWowItem[] => {
  const armorType = classToArmorType(selectedClass);
  const specs = selectedSpec.length ? selectedSpec : getAllClassSpecs(selectedClass);
  const specsDefs = specs.map((spec) => ALL_SPECS[spec]);
  const roles = specsDefs.map((specDef) => specDef.role);
  const mainStats = specsDefs.map((specDef) => specDef.mainStat);
  const weaponTypes = new Set(specsDefs.map((specDef) => specDef.weaponTypes).flat());
  const offhandTypes = new Set(specsDefs.map((specDef) => specDef.offhandTypes ?? []).flat());
  const seasonRaids = SEASON_RAIDS_LOOKUP[selectedSeason];
  const seasonDungeons: Array<TLootSource> = SEASON_DUNGEONS_LOOKUP[selectedSeason];
  const slots = new Set(selectedSlot);
  return items.filter((item) => {
    if (!(
      seasonDungeons.includes(item.lootSource) ||
      seasonRaids.includes((item.lootSource as TRaidBoss).raid)
    )) {
      return false;
    }
    // The weapon filter (MAINHAND) covers both one- and two-handed weapons
    const filterSlot = item.slot === EItemSlot.TWOHAND ? EItemSlot.MAINHAND : item.slot;
    if (slots.size && !slots.has(filterSlot)) {
      return false;
    }
    if (isWowItemArmor(item) && item.armorType !== armorType) {
      return false;
    }
    if (isWowItemWeapon(item) && !weaponTypes.has(item.weaponType)) {
      return false;
    }
    if (isWowItemOffhand(item) && !offhandTypes.has(item.offhandType)) {
      return false;
    }
    if (isWowItemTrinket(item) && !hasSelectedRoles(item, roles)) {
      return false;
    }
    const itemMainStats = getItemMainStats(item);
    if (itemMainStats.length && !itemMainStats.some((itemStat) => mainStats.includes(itemStat))) {
      return false;
    }
    if (!hasSelectedSecondaryStats(item, selectedStats)) {
      return false;
    }
    return true;
  });
};
