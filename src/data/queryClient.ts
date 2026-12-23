import { QueryClient } from '@tanstack/react-query';
import { createSyncStoragePersister } from '@tanstack/query-sync-storage-persister';
import type { PersistQueryClientOptions } from '@tanstack/react-query-persist-client';
import { GAME_DATA_KEY, MAX_CACHE_AGE_MS } from './dataFiles';

/**
 * Bump by hand when the shape of the data files changes, so browsers drop
 * caches written by the old code. Not the build hash: every publish rebuilds,
 * and that would throw away the whole cache each time.
 */
export const CACHE_SCHEMA_VERSION = '1';

export const createQueryClient = () => new QueryClient();

/**
 * Persists public game data to localStorage so returning visitors see it
 * instantly. Only queries under GAME_DATA_KEY are written: user data (later:
 * account, wishlists) must never be persisted, so it can't be left behind on
 * a shared computer.
 */
export const createPersistOptions = (
  storage: Storage = window.localStorage,
): Omit<PersistQueryClientOptions, 'queryClient'> => ({
  persister: createSyncStoragePersister({ storage, key: 'gear-optimiser-data' }),
  maxAge: MAX_CACHE_AGE_MS,
  buster: CACHE_SCHEMA_VERSION,
  dehydrateOptions: {
    shouldDehydrateQuery: (query) =>
      query.queryKey[0] === GAME_DATA_KEY && query.state.status === 'success',
  },
});
