import { afterEach, describe, expect, it, vi } from 'vitest';
import { act, renderHook, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import type { PropsWithChildren } from 'react';
import { OptimiserFilterContextProvider } from './OptimiserFilterContextProvider';
import { useOptimiserFilters } from './useOptimiserFilters';
import { GameDataProvider } from '../../data/GameDataProvider';
import { COMMON, META, fakeItem } from '../../test/fixtures';
import { serveDataFiles } from '../../test/fakeDataServer';
import { EArmorType, EItemSlot } from '../../types/items';

const mns2Helm = fakeItem(1, { slot: EItemSlot.HEAD, armorType: EArmorType.PLATE });
const twwHelm = fakeItem(2, {
  slot: EItemSlot.HEAD,
  armorType: EArmorType.PLATE,
  lootSource: 'FLOOD',
});

const renderFilters = () => {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  const wrapper = ({ children }: PropsWithChildren) => (
    <QueryClientProvider client={queryClient}>
      <GameDataProvider>
        <OptimiserFilterContextProvider>{children}</OptimiserFilterContextProvider>
      </GameDataProvider>
    </QueryClientProvider>
  );
  return renderHook(() => useOptimiserFilters(), { wrapper });
};

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('OptimiserFilterContextProvider', () => {
  it("loads the current season's items from the data files and filters them", async () => {
    serveDataFiles({
      'meta.json': META,
      'common.test.json': COMMON,
      'seasons/MNS2.test.json': [mns2Helm],
    });
    const { result } = renderFilters();

    await waitFor(() => expect(result.current.filteredItems).toEqual([mns2Helm]));
    expect(result.current.selectedSeason).toBe('MNS2');
    expect(result.current.selectedClass).toBe(6);
  });

  it('fetches the other season file when the season changes', async () => {
    const server = serveDataFiles({
      'meta.json': META,
      'common.test.json': COMMON,
      'seasons/MNS2.test.json': [mns2Helm],
      'seasons/TWWS3.test.json': [twwHelm],
    });
    const { result } = renderFilters();
    await waitFor(() => expect(result.current.filteredItems).toEqual([mns2Helm]));

    act(() => result.current.setSelectedSeason('TWWS3'));
    await waitFor(() => expect(result.current.filteredItems).toEqual([twwHelm]));
    expect(server.requests).toContain('/data/seasons/TWWS3.test.json');
  });

  it('clears the selected specs when the class changes', async () => {
    serveDataFiles({
      'meta.json': META,
      'common.test.json': COMMON,
      'seasons/MNS2.test.json': [],
    });
    const { result } = renderFilters();
    await waitFor(() => expect(result.current.isLoadingItems).toBe(false));

    act(() => result.current.setSelectedSpec([250]));
    expect(result.current.selectedSpec).toEqual([250]);
    act(() => result.current.setSelectedClass(1));
    expect(result.current.selectedClass).toBe(1);
    expect(result.current.selectedSpec).toEqual([]);
  });

  it('reports an error when the season file cannot be loaded', async () => {
    serveDataFiles({ 'meta.json': META, 'common.test.json': COMMON });
    const { result } = renderFilters();
    await waitFor(() => expect(result.current.isItemsError).toBe(true));
    expect(result.current.filteredItems).toEqual([]);
  });
});
