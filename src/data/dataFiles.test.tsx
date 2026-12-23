import { afterEach, describe, expect, it, vi } from 'vitest';
import { renderHook, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import type { PropsWithChildren } from 'react';
import { dataFileQueryKey, metaQueryKey, useSeasonItems } from './dataFiles';
import { createPersistOptions } from './queryClient';
import { META, fakeItem } from '../test/fixtures';
import { serveDataFiles } from '../test/fakeDataServer';

afterEach(() => {
  vi.unstubAllGlobals();
});

const setup = () => {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  const wrapper = ({ children }: PropsWithChildren) => (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );
  return { queryClient, wrapper };
};

describe('useSeasonItems', () => {
  it('re-reads meta.json and loads the new file when an old file name is gone (404)', async () => {
    const oldItem = fakeItem(1, {});
    const newItem = fakeItem(2, {});
    const server = serveDataFiles({
      'meta.json': META,
      'seasons/MNS2.test.json': [oldItem],
    });
    const { queryClient, wrapper } = setup();
    const { result } = renderHook(() => useSeasonItems('MNS2'), { wrapper });
    await waitFor(() => expect(result.current.data).toEqual([oldItem]));

    // A publish deploys a new file name and removes the old one. This tab
    // still has the old name, so its next fetch of that file gets a 404.
    server.deploy({
      'meta.json': {
        ...META,
        files: { ...META.files, seasons: { MNS2: 'seasons/MNS2.new.json' } },
      },
      'seasons/MNS2.new.json': [newItem],
      'seasons/MNS2.test.json': undefined,
    });
    await queryClient.refetchQueries({ queryKey: dataFileQueryKey('seasons/MNS2.test.json') });

    await waitFor(() => expect(result.current.data).toEqual([newItem]));
  });
});

describe('persisted cache', () => {
  it('persists only game data queries that succeeded', () => {
    const shouldDehydrateQuery = createPersistOptions(window.localStorage).dehydrateOptions!
      .shouldDehydrateQuery!;
    const query = (queryKey: unknown[], status = 'success') =>
      ({ queryKey, state: { status } }) as unknown as Parameters<typeof shouldDehydrateQuery>[0];

    expect(shouldDehydrateQuery(query([...metaQueryKey]))).toBe(true);
    expect(shouldDehydrateQuery(query([...dataFileQueryKey('common.x.json')]))).toBe(true);
    expect(shouldDehydrateQuery(query([...metaQueryKey], 'error'))).toBe(false);
    // Anything else (later: the signed-in user, wishlists) stays in memory only.
    expect(shouldDehydrateQuery(query(['me']))).toBe(false);
  });
});
