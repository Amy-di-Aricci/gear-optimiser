import { memo, PropsWithChildren, useCallback, useMemo, useState } from 'react';
import { DEFAULT_CLASS_ID, OptimiserFiltersContext } from './OptimiserFiltersContext';
import { EItemSlot, ESecondaryStat } from '../../types/items';
import { filterItems } from './filterItems';
import { useGameData } from '../../data/GameDataContext';
import { useSeasonItems } from '../../data/dataFiles';
import { CLASS_INFO } from '../../globals/classes';
import type { TCharacterSpec } from '../../types/spec';

export const OptimiserFilterContextProvider = memo(({ children }: PropsWithChildren) => {
  const gameData = useGameData();
  const [selectedClass, _setSelectedClass] = useState<number>(DEFAULT_CLASS_ID);
  const [selectedSpec, setSelectedSpec] = useState<number[]>([]);
  const setSelectedClass = useCallback((newValue: number) => {
    _setSelectedClass(newValue);
    setSelectedSpec([]);
  }, []);
  const [selectedSlot, setSelectedSlot] = useState<EItemSlot[]>([]);
  const [selectedStats, setSelectedStats] = useState<ESecondaryStat[]>([]);
  const [selectedSeason, setSelectedSeason] = useState<string>(gameData.defaultSeason);

  const seasonItems = useSeasonItems(selectedSeason);

  const filteredItems = useMemo(() => {
    if (!seasonItems.data) {
      return [];
    }
    const classSpecs = gameData.getClass(selectedClass)?.specs ?? [];
    const specs = selectedSpec.length
      ? selectedSpec
          .map((id) => gameData.getSpec(id))
          .filter((spec): spec is TCharacterSpec => spec !== undefined)
      : classSpecs;
    return filterItems(seasonItems.data, {
      armorType: CLASS_INFO[selectedClass]?.armorType,
      specs,
      selectedSlot,
      selectedStats,
    });
  }, [gameData, seasonItems.data, selectedClass, selectedSpec, selectedSlot, selectedStats]);

  const value = useMemo(
    () => ({
      filteredItems,
      isLoadingItems: seasonItems.isPending && seasonItems.fetchStatus !== 'idle',
      isItemsError: seasonItems.isError,
      selectedClass,
      setSelectedClass,
      selectedSpec,
      setSelectedSpec,
      selectedSlot,
      setSelectedSlot,
      selectedStats,
      setSelectedStats,
      selectedSeason,
      setSelectedSeason,
    }),
    [
      filteredItems,
      seasonItems.isPending,
      seasonItems.fetchStatus,
      seasonItems.isError,
      selectedClass,
      setSelectedClass,
      selectedSpec,
      selectedSlot,
      selectedStats,
      selectedSeason,
    ],
  );

  return (
    <OptimiserFiltersContext.Provider value={value}>{children}</OptimiserFiltersContext.Provider>
  );
});
