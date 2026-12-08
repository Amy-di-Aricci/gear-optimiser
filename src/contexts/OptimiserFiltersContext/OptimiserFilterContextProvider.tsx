import { memo, PropsWithChildren, useCallback, useMemo, useState } from 'react';
import { OptimiserFiltersContext } from './OptimiserFiltersContext';
import { ECharacterClass, ECharacterSpecName } from '../../types/spec';
import { EItemSlot, ESecondaryStat } from '../../types/items';
import { DEFAULT_CLASS, DEFAULT_SEASON } from './config';
import { GEAR_STORE } from '../../store/gear-store';
import { ESeason } from '../../types/seasons';
import { filterItems } from './filterItems';

export const OptimiserFilterContextProvider = memo(({ children }: PropsWithChildren) => {
  const [selectedClass, _setSelectedClass] = useState<ECharacterClass>(DEFAULT_CLASS);
  const [selectedSpec, setSelectedSpec] = useState<ECharacterSpecName[]>([]);
  const setSelectedClass = useCallback((newValue: ECharacterClass) => {
    _setSelectedClass(newValue);
    setSelectedSpec([]);
  }, []);
  const [selectedSlot, setSelectedSlot] = useState<EItemSlot[]>([]);
  const [selectedStats, setSelectedStats] = useState<ESecondaryStat[]>([]);
  const [selectedSeason, setSelectedSeason] = useState<ESeason>(DEFAULT_SEASON);
  const filteredItems = useMemo(
    () =>
      filterItems(GEAR_STORE, {
        selectedClass,
        selectedSpec,
        selectedSlot,
        selectedStats,
        selectedSeason,
      }),
    [selectedClass, selectedSpec, selectedSlot, selectedStats, selectedSeason],
  );

  const value = useMemo(
    () => ({
      filteredItems,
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
    ],
  );

  return (
    <OptimiserFiltersContext.Provider value={value}>{children}</OptimiserFiltersContext.Provider>
  );
});
