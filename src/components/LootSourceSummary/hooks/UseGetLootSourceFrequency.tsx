import { reduce } from 'lodash';
import { useMemo } from 'react';
import { useOptimiserFilters } from '../../../contexts/OptimiserFiltersContext';
import { isRaidBossSource, TLootSource } from '../../../types/items';
import { useGameData } from '../../../data/GameDataContext';

export type TLootSourceFrequency = {
  name: string;
  value: number;
  lootSource: TLootSource;
};

// Raid sources are objects, so they can't be compared or used as Map keys
// directly (two equal objects are still different references). Group by a
// string built from their codes instead.
const getLootSourceKey = (lootSource: TLootSource) =>
  isRaidBossSource(lootSource) ? `${lootSource.raid}/${lootSource.bossName}` : lootSource;

// Loot sources of the filtered items, most items first. The single source of
// truth for the summary card and tooltip: the card's background is the first
// entry's image, so it always matches the top of the list.
export const useGetLootSourceFrequency = () => {
  const { filteredItems } = useOptimiserFilters();
  const { getLootSourceName } = useGameData();

  return useMemo(() => {
    const lootSourceFrequency = reduce(
      filteredItems,
      (acc, currentItem) => {
        const key = getLootSourceKey(currentItem.lootSource);
        const entry = acc.get(key);
        if (entry) {
          entry.value += 1;
        } else {
          acc.set(key, {
            name: getLootSourceName(currentItem.lootSource),
            value: 1,
            lootSource: currentItem.lootSource,
          });
        }
        return acc;
      },
      new Map<string, TLootSourceFrequency>(),
    );

    return [...lootSourceFrequency.values()].sort((a, b) => b.value - a.value);
  }, [filteredItems, getLootSourceName]);
};
