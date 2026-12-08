import {
  EArmorType,
  EItemSlot,
  EMainStat,
  EOffhandType,
  ESecondaryStat,
  EWeaponType,
  isWowItemArmor,
  isWowItemOffhand,
  isWowItemTrinket,
  isWowItemWeapon,
  TWowItem,
} from '../../types/items';
import type { TCharacterSpec } from '../../types/spec';
import { hasSelectedRoles, hasSelectedSecondaryStats } from '../../components/ItemTable/utils';
import { getItemMainStats } from '../../utils/mappers';
import { ERole } from '../../types/roles';

export type TItemFilters = {
  /** The class's armor type; `undefined` (unknown class) hides all armor. */
  armorType: EArmorType | undefined;
  /** The selected specs, or every spec of the class when none is selected. */
  specs: TCharacterSpec[];
  /** Empty means every slot. */
  selectedSlot: EItemSlot[];
  /** Empty (or all four) means any secondary stats. */
  selectedStats: ESecondaryStat[];
};

/**
 * Returns the items that the given specs can use. `items` is one season's
 * data file, so there is no season filter here. Pure: no React, so it can
 * be unit-tested directly.
 */
export const filterItems = (
  items: TWowItem[],
  { armorType, specs, selectedSlot, selectedStats }: TItemFilters,
): TWowItem[] => {
  // The data files carry the API's string values; they equal the enum values
  // (src/api/contract.test.ts), so these casts only change the static type.
  const roles = specs.map((spec) => spec.role as ERole);
  const mainStats = specs.map((spec) => spec.mainStat as EMainStat);
  const weaponTypes = new Set(specs.flatMap((spec) => spec.weaponTypes as EWeaponType[]));
  const offhandTypes = new Set(specs.flatMap((spec) => spec.offhandTypes as EOffhandType[]));
  const slots = new Set(selectedSlot);
  return items.filter((item) => {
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
