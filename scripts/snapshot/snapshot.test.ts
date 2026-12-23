// @vitest-environment node
import { readFileSync } from 'node:fs';
import { describe, expect, it, vi } from 'vitest';
import {
  buildSnapshot,
  contentHash,
  createApiGet,
  createValidator,
  SnapshotError,
  TSnapshotMeta,
} from './snapshot';

const openapi = JSON.parse(readFileSync(new URL('../../openapi.json', import.meta.url), 'utf8'));
const validate = createValidator(openapi);

// Small fake API answers in the shapes openapi.json describes.
const season = (code: string) => ({
  code,
  expansion: 'MN',
  shortName: 'Season 2',
  tierName: null,
  imageKey: null,
  startsAt: null,
  endsAt: null,
  isCurrent: code === 'MNS2',
  status: 'ACTIVE',
});
const responses: Record<string, unknown> = {
  '/api/meta': { dataVersion: 7, currentSeason: 'MNS2' },
  '/api/expansions': [
    { code: 'MN', name: 'Midnight', imageKey: null, slimImageKey: null, maxLevel: 90 },
  ],
  '/api/seasons': [season('MNS1'), season('MNS2')],
  '/api/seasons/MNS1': { ...season('MNS1'), instances: [] },
  '/api/seasons/MNS2': {
    ...season('MNS2'),
    instances: [
      {
        code: 'KTX',
        type: 'RAID',
        name: 'Kithix',
        shortName: null,
        imageKey: null,
        bosses: [{ code: 'KITHIX', name: "Kith'ix" }],
      },
    ],
  },
  '/api/seasons/MNS1/items': [],
  '/api/seasons/MNS2/items': [
    {
      itemId: 1,
      name: 'Fake Ring',
      imgId: '1',
      secondaryStats: ['CRIT'],
      specialEffect: null,
      lootSource: { raid: 'KTX', bossName: 'KITHIX' },
      slot: 'FINGER',
    },
  ],
  '/api/specs': [
    {
      blizzardClassId: 6,
      name: 'Death Knight',
      specs: [
        {
          blizzardSpecId: 250,
          name: 'Blood',
          role: 'TANK',
          mainStat: 'STR',
          weaponTypes: ['SWORD2H'],
          offhandTypes: [],
        },
      ],
    },
  ],
};
const fakeGet =
  (overrides: Record<string, unknown> = {}) =>
  async (path: string) => {
    const all = { ...responses, ...overrides };
    if (!(path in all)) throw new Error(`unexpected ${path}`);
    return structuredClone(all[path]);
  };

describe('buildSnapshot', () => {
  it('writes meta.json, a common file and one file per season, named by content hash', async () => {
    const files = await buildSnapshot(fakeGet(), validate, new Date('2026-12-08T00:00:00Z'));
    const byPath = Object.fromEntries(files.map((f) => [f.path, f.contents]));
    const meta = JSON.parse(byPath['meta.json']) as TSnapshotMeta;

    expect(meta).toMatchObject({
      dataVersion: 7,
      currentSeason: 'MNS2',
      generatedAt: '2026-12-08T00:00:00.000Z',
    });
    expect(Object.keys(meta.files.seasons)).toEqual(['MNS1', 'MNS2']);
    expect(Object.keys(byPath).sort()).toEqual(
      ['meta.json', meta.files.common, ...Object.values(meta.files.seasons)].sort(),
    );

    const mns2 = byPath[meta.files.seasons.MNS2];
    expect(meta.files.seasons.MNS2).toBe(`seasons/MNS2.${contentHash(mns2)}.json`);
    expect(JSON.parse(mns2)).toEqual(responses['/api/seasons/MNS2/items']);

    const common = JSON.parse(byPath[meta.files.common]);
    expect(common.seasons.map((s: { code: string }) => s.code)).toEqual(['MNS1', 'MNS2']);
    expect(common.classes[0].specs[0].blizzardSpecId).toBe(250);
  });

  it('keeps a file name when its contents are unchanged and changes it when they change', async () => {
    const before = await buildSnapshot(fakeGet(), validate);
    const after = await buildSnapshot(
      fakeGet({ '/api/seasons/MNS1/items': responses['/api/seasons/MNS2/items'] }),
      validate,
    );
    const seasonFiles = (files: typeof before) =>
      (JSON.parse(files.find((f) => f.path === 'meta.json')!.contents) as TSnapshotMeta).files
        .seasons;
    expect(seasonFiles(after).MNS2).toBe(seasonFiles(before).MNS2);
    expect(seasonFiles(after).MNS1).not.toBe(seasonFiles(before).MNS1);
  });

  it('fails when a response does not match openapi.json', async () => {
    const badItem = { itemId: 'not a number', name: 'Broken' };
    await expect(
      buildSnapshot(fakeGet({ '/api/seasons/MNS2/items': [badItem] }), validate),
    ).rejects.toThrow(/\/api\/seasons\/MNS2\/items doesn't match openapi.json/);
  });

  it('refuses a season code that could escape the output folder', async () => {
    const evil = { ...season('MNS1'), code: '../../index' };
    await expect(buildSnapshot(fakeGet({ '/api/seasons': [evil] }), validate)).rejects.toThrow(
      SnapshotError,
    );
  });
});

describe('createApiGet', () => {
  const json = (status: number, body: unknown = {}) =>
    new Response(JSON.stringify(body), { status });
  const make = (fetchMock: ReturnType<typeof vi.fn>, token?: string) =>
    createApiGet({
      apiOrigin: 'https://api.example.test',
      token,
      fetch: fetchMock as unknown as typeof fetch,
      log: () => {},
    });

  it('sends the build token as a Bearer token', async () => {
    const fetchMock = vi.fn().mockResolvedValue(json(200, { ok: true }));
    await make(fetchMock, 'secret-token')('/api/meta');
    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe('https://api.example.test/api/meta');
    expect(init.headers.Authorization).toBe('Bearer secret-token');
  });

  it('sends no Authorization header without a token', async () => {
    const fetchMock = vi.fn().mockResolvedValue(json(200));
    await make(fetchMock)('/api/meta');
    expect(fetchMock.mock.calls[0][1].headers).not.toHaveProperty('Authorization');
  });

  it('retries once on 503 (cold start) and returns the second answer', async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(json(503))
      .mockResolvedValueOnce(json(200, { dataVersion: 1 }));
    await expect(make(fetchMock)('/api/meta')).resolves.toEqual({ dataVersion: 1 });
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it('retries once on a timeout', async () => {
    const fetchMock = vi
      .fn()
      .mockRejectedValueOnce(new DOMException('timed out', 'TimeoutError'))
      .mockResolvedValueOnce(json(200, []));
    await expect(make(fetchMock)('/api/specs')).resolves.toEqual([]);
  });

  it('gives up after the retry fails too', async () => {
    const fetchMock = vi.fn().mockResolvedValue(json(502));
    await expect(make(fetchMock)('/api/meta')).rejects.toThrow('GET /api/meta answered 502');
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it('does not retry other errors', async () => {
    const fetchMock = vi.fn().mockResolvedValue(json(404));
    await expect(make(fetchMock)('/api/meta')).rejects.toThrow('answered 404');
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });
});
