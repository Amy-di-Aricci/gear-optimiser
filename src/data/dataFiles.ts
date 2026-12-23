// Reads the static data files from /data/ (written by `npm run snapshot` at
// build time) through TanStack Query. Freshness rules: docs/backend-migration.md.
import { QueryClient, useQuery, useQueryClient } from '@tanstack/react-query';
import type { TSnapshotCommon, TSnapshotMeta } from '../api/snapshot';
import type { TWowItem } from '../types/items';

/** Every game-data query key starts with this; only these are persisted. */
export const GAME_DATA_KEY = 'gameData';
export const metaQueryKey = [GAME_DATA_KEY, 'meta'] as const;
export const dataFileQueryKey = (file: string) => [GAME_DATA_KEY, 'file', file] as const;

/** How long cached game data may be used: older entries are dropped at startup. */
export const MAX_CACHE_AGE_MS = 7 * 24 * 60 * 60 * 1000;

export class DataFileNotFoundError extends Error {}

const fetchJson = async <T>(file: string, init?: RequestInit): Promise<T> => {
  const response = await fetch(`/data/${file}`, init);
  if (response.status === 404) {
    throw new DataFileNotFoundError(`/data/${file} not found`);
  }
  if (!response.ok) {
    throw new Error(`/data/${file} answered ${response.status}`);
  }
  return response.json() as Promise<T>;
};

/**
 * The small index of data file names. Checked again after a minute, on
 * window focus and every 5 minutes while the tab is visible. `no-cache`
 * makes the browser revalidate with the CDN, which usually answers 304.
 */
export const useMeta = () =>
  useQuery({
    queryKey: metaQueryKey,
    queryFn: () => fetchJson<TSnapshotMeta>('meta.json', { cache: 'no-cache' }),
    staleTime: 60_000,
    gcTime: MAX_CACHE_AGE_MS,
    refetchOnWindowFocus: true,
    refetchInterval: 5 * 60_000,
  });

const fetchDataFile = async <T>(queryClient: QueryClient, file: string) => {
  try {
    return await fetchJson<T>(file);
  } catch (error) {
    // A tab left open across a publish asks for a file the new deploy no
    // longer has. Re-read meta.json; its new file name starts a new query.
    if (error instanceof DataFileNotFoundError) {
      void queryClient.invalidateQueries({ queryKey: metaQueryKey });
    }
    throw error;
  }
};

/**
 * A content-hashed data file. Its name changes whenever its contents do, so
 * a cached copy never goes stale (`staleTime: Infinity`).
 */
const useDataFile = <T>(file: string | undefined) => {
  const queryClient = useQueryClient();
  return useQuery({
    queryKey: dataFileQueryKey(file ?? ''),
    queryFn: () => fetchDataFile<T>(queryClient, file!),
    enabled: Boolean(file),
    staleTime: Infinity,
    gcTime: MAX_CACHE_AGE_MS,
    retry: (failureCount, error) => !(error instanceof DataFileNotFoundError) && failureCount < 2,
  });
};

/** Expansions, seasons with their instances and bosses, classes and specs. */
export const useCommonData = () => {
  const meta = useMeta();
  return useDataFile<TSnapshotCommon>(meta.data?.files.common);
};

/** All items of one season. `undefined` code or an unknown season: no query. */
export const useSeasonItems = (seasonCode: string | undefined) => {
  const meta = useMeta();
  const file = seasonCode ? meta.data?.files.seasons[seasonCode] : undefined;
  return useDataFile<TWowItem[]>(file);
};
