// The bundled snapshot (bundled-data/) is what builds ship while no API is
// deployed. These tests keep it honest: unedited, and still matching the
// API contract in openapi.json after that file changes.
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import openapi from '../../openapi.json';
import { checkSnapshotFiles, contentHash, createValidator } from './snapshot.ts';
import type { TSnapshotCommon } from './snapshot.ts';

const bundledDir = join(__dirname, '..', '..', 'bundled-data');

describe('bundled snapshot', () => {
  it('is unedited and matches openapi.json', async () => {
    const { meta, files } = await checkSnapshotFiles((path) =>
      readFile(join(bundledDir, path), 'utf8'),
    );
    const validate = createValidator(openapi);

    const common = JSON.parse(files.get(meta.files.common)!) as TSnapshotCommon;
    validate('expansions', 'common.expansions', common.expansions);
    validate('specs', 'common.classes', common.classes);
    for (const season of common.seasons)
      validate('season', `common.seasons.${season.code}`, season);

    expect(Object.keys(meta.files.seasons).sort()).toEqual(
      common.seasons.map((s) => s.code).sort(),
    );
    expect(common.seasons.map((s) => s.code)).toContain(meta.currentSeason);
    for (const [code, path] of Object.entries(meta.files.seasons)) {
      const items = validate<unknown[]>('items', path, JSON.parse(files.get(path)!));
      expect(items.length, `${code} has items`).toBeGreaterThan(0);
    }
  });
});

describe('checkSnapshotFiles', () => {
  const common = '{"expansions":[],"seasons":[],"classes":[]}';
  const commonPath = `common.${contentHash(common)}.json`;
  const fakeFs = (files: Record<string, string>) => async (path: string) => {
    if (!(path in files)) throw new Error(`ENOENT ${path}`);
    return files[path];
  };
  const meta = (files: object) =>
    JSON.stringify({ dataVersion: 1, currentSeason: 'X', generatedAt: '', files });

  it('accepts files whose content matches their name', async () => {
    const read = fakeFs({
      'meta.json': meta({ common: commonPath, seasons: {} }),
      [commonPath]: common,
    });
    await expect(checkSnapshotFiles(read)).resolves.toBeDefined();
  });

  it('rejects a file edited by hand', async () => {
    const read = fakeFs({
      'meta.json': meta({ common: commonPath, seasons: {} }),
      [commonPath]: common.replace('[]', '[1]'),
    });
    await expect(checkSnapshotFiles(read)).rejects.toThrow('changed by hand');
  });

  it('rejects file names outside the snapshot layout', async () => {
    for (const path of ['../index.html', 'seasons/../../x.aaaaaaaaaaaa.json', 'common.json']) {
      const read = fakeFs({ 'meta.json': meta({ common: path, seasons: {} }), [path]: common });
      await expect(checkSnapshotFiles(read)).rejects.toThrow('Unexpected file name');
    }
  });
});
