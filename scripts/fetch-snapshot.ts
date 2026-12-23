// Writes the static data snapshot to public/data/ from the API at API_ORIGIN.
//
//   npm run snapshot            fails on any error (what builds use)
//   npm run snapshot -- --dev   keeps the last snapshot if the API is down
//
// Env: API_ORIGIN (required), SNAPSHOT_TOKEN (optional build token). Locally
// both can go in .env.local. The token is never printed.
import { mkdir, readFile, rename, rm, writeFile, access } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  buildSnapshot,
  createApiGet,
  createValidator,
  SnapshotError,
} from './snapshot/snapshot.ts';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const outDir = join(root, 'public', 'data');
const tmpDir = join(root, 'public', '.data-tmp');
const devMode = process.argv.includes('--dev');

const main = async () => {
  const apiOrigin = process.env.API_ORIGIN;
  if (!apiOrigin) {
    throw new SnapshotError('API_ORIGIN is not set (see .env.example)');
  }
  const openapi = JSON.parse(await readFile(join(root, 'openapi.json'), 'utf8'));
  const get = createApiGet({ apiOrigin, token: process.env.SNAPSHOT_TOKEN || undefined });
  console.log(`Fetching snapshot from ${new URL(apiOrigin).origin}`);
  const files = await buildSnapshot(get, createValidator(openapi));

  // Write everything to a temporary folder first, then swap it in, so a
  // failure halfway never leaves a mix of old and new files.
  await rm(tmpDir, { recursive: true, force: true });
  for (const file of files) {
    const target = join(tmpDir, file.path);
    await mkdir(dirname(target), { recursive: true });
    await writeFile(target, file.contents);
  }
  await rm(outDir, { recursive: true, force: true });
  await rename(tmpDir, outDir);
  console.log(`Wrote ${files.length} files to public/data/`);
};

const exists = (path: string) =>
  access(path).then(
    () => true,
    () => false,
  );

main().catch(async (error: unknown) => {
  const message = error instanceof SnapshotError ? error.message : String(error);
  await rm(tmpDir, { recursive: true, force: true });
  if (devMode && (await exists(join(outDir, 'meta.json')))) {
    console.warn(`Snapshot not updated (${message}). Keeping the last one in public/data/.`);
    return;
  }
  console.error(`Snapshot failed: ${message}`);
  process.exitCode = 1;
});
