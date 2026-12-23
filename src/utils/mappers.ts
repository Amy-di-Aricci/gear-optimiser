import {
  EArmorType,
  EMainStat,
  isWowItemArmor,
  isWowItemTrinket,
  isWowItemWeapon,
  TWowItem,
} from '../types/items';

export const armorTypeToMainStats = (armorType: EArmorType): Array<EMainStat> => {
  switch (armorType) {
    case EArmorType.CLOTH: {
      return [EMainStat.INT];
    }
    case EArmorType.LEATHER: {
      return [EMainStat.INT, EMainStat.AGI];
    }
    case EArmorType.MAIL: {
      return [EMainStat.INT, EMainStat.AGI];
    }
    case EArmorType.PLATE: {
      return [EMainStat.INT, EMainStat.STR];
    }
  }
};

export const getItemMainStats = (item: TWowItem): EMainStat[] => {
  if (isWowItemArmor(item)) {
    return armorTypeToMainStats(item.armorType);
  }
  if (isWowItemWeapon(item)) {
    return item.mainStats;
  }
  if (isWowItemTrinket(item)) {
    return item.mainStats;
  }
  return [];
};
