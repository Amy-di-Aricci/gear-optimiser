import { useMemo } from 'react';
import { SmartMultiSelector, TSmartSelectorItem } from '../SmartSelector';
import { useOptimiserFilters } from '../../contexts/OptimiserFiltersContext';
import { useGameData } from '../../data/GameDataContext';
import { SPEC_ICONS, UNKNOWN_ICON } from '../../globals/classes';

export const CharacterSpecSelector = () => {
  const { selectedClass, selectedSpec, setSelectedSpec } = useOptimiserFilters();
  const { getClass } = useGameData();
  const availableSpecsItems = useMemo<TSmartSelectorItem<number>[]>(
    () =>
      (getClass(selectedClass)?.specs ?? []).map((spec) => ({
        id: spec.blizzardSpecId,
        iconSrc: SPEC_ICONS[spec.blizzardSpecId] ?? UNKNOWN_ICON,
        name: spec.name,
      })),
    [getClass, selectedClass],
  );

  return (
    <SmartMultiSelector
      items={availableSpecsItems}
      currentSelectedIds={selectedSpec}
      setCurrentSelectedIds={setSelectedSpec}
    />
  );
};
