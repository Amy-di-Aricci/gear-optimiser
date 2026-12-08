import { describe, expect, it } from 'vitest';
import { act, renderHook } from '@testing-library/react';
import { OptimiserFilterContextProvider } from './OptimiserFilterContextProvider';
import { useOptimiserFilters } from './useOptimiserFilters';
import { ECharacterClass, ECharacterSpecName } from '../../types/spec';

describe('OptimiserFilterContextProvider', () => {
  const renderFilters = () =>
    renderHook(() => useOptimiserFilters(), { wrapper: OptimiserFilterContextProvider });

  it('provides filtered items from the bundled data', () => {
    const { result } = renderFilters();
    expect(result.current.filteredItems.length).toBeGreaterThan(0);
  });

  it('clears the selected specs when the class changes', () => {
    const { result } = renderFilters();
    act(() => result.current.setSelectedSpec([ECharacterSpecName.BLOOD]));
    expect(result.current.selectedSpec).toEqual([ECharacterSpecName.BLOOD]);

    act(() => result.current.setSelectedClass(ECharacterClass.WARRIOR));
    expect(result.current.selectedClass).toBe(ECharacterClass.WARRIOR);
    expect(result.current.selectedSpec).toEqual([]);
  });
});
