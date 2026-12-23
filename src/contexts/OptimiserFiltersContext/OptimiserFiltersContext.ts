import { createContext } from 'react';
import { noop } from 'lodash';
import { EItemSlot, ESecondaryStat, TWowItem } from '../../types/items';

/** Death Knight (Blizzard class ID 6) is selected on first load. */
export const DEFAULT_CLASS_ID = 6;

type TOptimiserFiltersContext = {
  filteredItems: TWowItem[];
  /** The selected season's data file is still loading. */
  isLoadingItems: boolean;
  /** The selected season's data file failed to load. */
  isItemsError: boolean;
  /** Blizzard playable class ID. */
  selectedClass: number;
  setSelectedClass: (blizzardClassId: number) => void;
  /** Blizzard spec IDs; empty means every spec of the class. */
  selectedSpec: number[];
  setSelectedSpec: (blizzardSpecIds: number[]) => void;
  selectedSlot: EItemSlot[];
  setSelectedSlot: (newSlot: EItemSlot[]) => void;
  selectedStats: ESecondaryStat[];
  setSelectedStats: (newStats: ESecondaryStat[]) => void;
  /** Season code, e.g. MNS2. */
  selectedSeason: string;
  setSelectedSeason: (seasonCode: string) => void;
};

export const OptimiserFiltersContext = createContext<TOptimiserFiltersContext>({
  filteredItems: [],
  isLoadingItems: false,
  isItemsError: false,
  selectedClass: DEFAULT_CLASS_ID,
  setSelectedClass: noop,
  selectedSpec: [],
  setSelectedSpec: noop,
  selectedSlot: [],
  setSelectedSlot: noop,
  selectedStats: [],
  setSelectedStats: noop,
  selectedSeason: '',
  setSelectedSeason: noop,
});
