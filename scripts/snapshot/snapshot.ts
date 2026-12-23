// Builds the static data snapshot from the API's public read endpoints.
// Pure functions plus an injectable `fetch`, so the tests need no network.
// Plan: docs/backend-migration.md (data fetching) and the API repo's
// docs/api.md (public data delivery).
import { createHash } from 'node:crypto';
import { Ajv } from 'ajv';
import type {
  TApiCharacterClass,
  TApiExpansion,
  TApiItem,
  TApiMeta,
  TApiSeason,
  TApiSeasonDetail,
} from '../../src/api/types.ts';

export const REQUEST_TIMEOUT_MS = 60_000;
// Same rule as the API's season code parameter.
const SEASON_CODE = /^[A-Z0-9_]{1,16}$/;
const RETRY_STATUSES = new Set([502, 503, 504]);

/** Contents of `public/data/common.<hash>.json`. */
export type TSnapshotCommon = {
  expansions: TApiExpansion[];
  seasons: TApiSeasonDetail[];
  classes: TApiCharacterClass[];
};

/** Contents of `public/data/meta.json`. File names are relative to `/data/`. */
export type TSnapshotMeta = {
  dataVersion: number;
  currentSeason: string | null;
  generatedAt: string;
  files: {
    common: string;
    seasons: Record<string, string>;
  };
};

export type TSnapshotFile = { path: string; contents: string };

type TFetch = typeof fetch;

export class SnapshotError extends Error {}

/** First 12 hex chars of SHA-256: plenty to tell versions of one file apart. */
export const contentHash = (contents: string) =>
  createHash('sha256').update(contents).digest('hex').slice(0, 12);

/**
 * Validates API responses against the schemas in the committed openapi.json,
 * so a response that doesn't match the generated types fails the build
 * instead of shipping broken data.
 */
export const createValidator = (openapi: { components: { schemas: Record<string, unknown> } }) => {
  // OpenAPI 3.0 schemas are close enough to JSON Schema for Ajv: it knows
  // `nullable`, and `strict: false` lets it skip OpenAPI-only keywords such as
  // `example`.
  const ajv = new Ajv({ allErrors: true, strict: false });
  ajv.addFormat('date-time', (value: string) => !Number.isNaN(Date.parse(value)));
  ajv.addSchema({ $id: 'openapi', components: openapi.components });
  const ref = (name: string) => ({ $ref: `openapi#/components/schemas/${name}` });
  const schemas = {
    meta: ref('MetaDto'),
    expansions: { type: 'array', items: ref('ExpansionDto') },
    seasons: { type: 'array', items: ref('SeasonDto') },
    season: ref('SeasonDetailDto'),
    specs: { type: 'array', items: ref('CharacterClassDto') },
    items: {
      type: 'array',
      items: {
        oneOf: [
          'ArmorItemDto',
          'WeaponItemDto',
          'OffhandItemDto',
          'TrinketItemDto',
          'MiscItemDto',
        ].map(ref),
      },
    },
  };
  const compiled = Object.fromEntries(
    Object.entries(schemas).map(([key, schema]) => [key, ajv.compile(schema)]),
  ) as Record<keyof typeof schemas, ReturnType<Ajv['compile']>>;

  return <T>(kind: keyof typeof schemas, path: string, data: unknown): T => {
    const validate = compiled[kind];
    if (!validate(data)) {
      const details = ajv.errorsText(validate.errors?.slice(0, 5), { dataVar: 'response' });
      throw new SnapshotError(`${path} doesn't match openapi.json: ${details}`);
    }
    return data as T;
  };
};

export type TClientOptions = {
  apiOrigin: string;
  /** Build token; sent as a Bearer token and never logged. */
  token?: string;
  fetch?: TFetch;
  timeoutMs?: number;
  log?: (message: string) => void;
};

/**
 * GETs JSON from the API. On a timeout or 502/503/504 (a Render cold start),
 * retries that request once, then gives up.
 */
export const createApiGet = ({
  apiOrigin,
  token,
  fetch: fetchFn = fetch,
  timeoutMs = REQUEST_TIMEOUT_MS,
  log = console.log,
}: TClientOptions) => {
  const origin = new URL(apiOrigin).origin;
  const headers: Record<string, string> = { Accept: 'application/json' };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const attempt = async (path: string) => {
    try {
      const response = await fetchFn(`${origin}${path}`, {
        headers,
        signal: AbortSignal.timeout(timeoutMs),
      });
      return { response };
    } catch (error) {
      if (error instanceof DOMException && error.name === 'TimeoutError') {
        return { timedOut: true as const };
      }
      // Node's fetch hides the useful part (e.g. ECONNREFUSED) in `cause`.
      const cause = (error as Error & { cause?: { code?: string } }).cause?.code;
      throw new SnapshotError(
        `GET ${path} failed: ${(error as Error).message}${cause ? ` (${cause})` : ''}`,
      );
    }
  };

  return async (path: string): Promise<unknown> => {
    let result = await attempt(path);
    const retryable = (r: typeof result) =>
      'timedOut' in r || RETRY_STATUSES.has(r.response.status);
    if (retryable(result)) {
      log(
        `GET ${path}: ${'timedOut' in result ? 'timed out' : result.response.status}, retrying once`,
      );
      result = await attempt(path);
    }
    if ('timedOut' in result) {
      throw new SnapshotError(`GET ${path} timed out twice`);
    }
    if (!result.response.ok) {
      throw new SnapshotError(`GET ${path} answered ${result.response.status}`);
    }
    return result.response.json();
  };
};

/** Fetches everything the public site needs and returns the files to write. */
export const buildSnapshot = async (
  get: (path: string) => Promise<unknown>,
  validate: ReturnType<typeof createValidator>,
  now = new Date(),
): Promise<TSnapshotFile[]> => {
  const fetchAs = async <T>(kind: Parameters<typeof validate>[0], path: string) =>
    validate<T>(kind, path, await get(path));

  const meta = await fetchAs<TApiMeta>('meta', '/api/meta');
  const [expansions, seasonList, classes] = await Promise.all([
    fetchAs<TApiExpansion[]>('expansions', '/api/expansions'),
    fetchAs<TApiSeason[]>('seasons', '/api/seasons'),
    fetchAs<TApiCharacterClass[]>('specs', '/api/specs'),
  ]);

  // One season at a time: a sleeping API on a small instance copes better
  // with a steady trickle than with a burst.
  const seasons: TApiSeasonDetail[] = [];
  const files: TSnapshotFile[] = [];
  const seasonFiles: Record<string, string> = {};
  for (const { code } of seasonList) {
    // The code becomes part of a file path: refuse anything but a plain code
    // so a bad value can't write outside public/data (e.g. "../../index").
    if (!SEASON_CODE.test(code)) {
      throw new SnapshotError(`Unexpected season code ${JSON.stringify(code)}`);
    }
    const encoded = encodeURIComponent(code);
    seasons.push(await fetchAs<TApiSeasonDetail>('season', `/api/seasons/${encoded}`));
    const items = await fetchAs<TApiItem[]>('items', `/api/seasons/${encoded}/items`);
    const contents = JSON.stringify(items);
    const path = `seasons/${code}.${contentHash(contents)}.json`;
    files.push({ path, contents });
    seasonFiles[code] = path;
  }

  const common: TSnapshotCommon = { expansions, seasons, classes };
  const commonContents = JSON.stringify(common);
  const commonPath = `common.${contentHash(commonContents)}.json`;
  files.push({ path: commonPath, contents: commonContents });

  const snapshotMeta: TSnapshotMeta = {
    dataVersion: meta.dataVersion,
    currentSeason: meta.currentSeason,
    generatedAt: now.toISOString(),
    files: { common: commonPath, seasons: seasonFiles },
  };
  files.push({ path: 'meta.json', contents: JSON.stringify(snapshotMeta, null, 2) });
  return files;
};
