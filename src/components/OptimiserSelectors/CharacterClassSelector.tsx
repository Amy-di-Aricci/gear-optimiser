import { useMemo } from 'react';
import { useOptimiserFilters } from '../../contexts/OptimiserFiltersContext';
import { useGameData } from '../../data/GameDataContext';
import { CLASS_INFO, UNKNOWN_ICON } from '../../globals/classes';
import { SmartSelector, TSmartSelectorItem } from '../SmartSelector';

export const CharacterClassSelector = () => {
  const { selectedClass, setSelectedClass } = useOptimiserFilters();
  const { classes } = useGameData();
  const items = useMemo<TSmartSelectorItem<number>[]>(
    () =>
      classes.map((characterClass) => ({
        id: characterClass.blizzardClassId,
        iconSrc: CLASS_INFO[characterClass.blizzardClassId]?.icon ?? UNKNOWN_ICON,
        // Empty on purpose: the class icons are shown without labels.
        name: '',
      })),
    [classes],
  );
  return (
    <SmartSelector
      items={items}
      currentSelectedId={selectedClass}
      setCurrentSelectedId={setSelectedClass}
    />
  );
};
