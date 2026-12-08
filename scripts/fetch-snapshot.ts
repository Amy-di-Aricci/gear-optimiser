// Writes the static data snapshot to public/data/.
//
//   npm run snapshot              API_ORIGIN set: fetch from the API, fail on any error.
//                                 API_ORIGIN unset: copy the bundled snapshot (bundled-data/).
//   npm run snapshot -- --dev     like the above, but if the API is down keeps the last
//                                 snapshot, or uses the bundled one if there is none
//   npm run snapshot -- --bundle  fetch from the API into bundled-data/ (commit the result)
//
// The bundled snapshot keeps builds working until a deployed API exists
// (docs/backend-migration.md, "Until the API is deployed"). Once API_ORIGIN
// is set, an API failure fails the build: it never silently falls back to
// older bundled data.
//
// Env: API_ORIGIN, SNAPSHOT_TOKEN (optional build token). Locally both can
// go in .env.local. The token is never printed.
import { access, cp, mkdir, readFile, rename, rm, writeFile } from 'node:fs/promises';
import { basename, dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  buildSnapshot,
  checkSnapshotFiles,
  createApiGet,
  createValidator,
  SnapshotError,
  type TSnapshotFile,
} from './snapshot/snapshot.ts';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const publicDataDir = join(root, 'public', 'data');
const bundledDir = join(root, 'bundled-data');
const devMode = process.argv.includes('--dev');
const bundleMode = process.argv.includes('--bundle');
const outDir = bundleMode ? bundledDir : publicDataDir;
const tmpDir = join(dirname(outDir), `.${basename(outDir)}-tmp`);

const exists = (path: string) =>
  access(path).then(
    () => true,
    () => false,
  );

// Everything goes to a temporary folder first and is then swapped in, so a
// failure halfway never leaves a mix of old and new files.
const swapIn = async () => {
  await rm(outDir, { recursive: true, force: true });
  await rename(tmpDir, outDir);
};

const writeFiles = async (files: TSnapshotFile[]) => {
  await rm(tmpDir, { recursive: true, force: true });
  for (const file of files) {
    const target = join(tmpDir, file.path);
    await mkdir(dirname(target), { recursive: true });
    await writeFile(target, file.contents);
  }
  await swapIn();
};

const copyBundled = async (reason: string) => {
  const { meta } = await checkSnapshotFiles((path) => readFile(join(bundledDir, path), 'utf8'));
  await rm(tmpDir, { recursive: true, force: true });
  await cp(bundledDir, tmpDir, { recursive: true });
  await swapIn();
  console.warn(
    `${reason}: using the bundled snapshot (generated ${meta.generatedAt}, data version ${meta.dataVersion}).`,
  );
};

const main = async () => {
  const apiOrigin = process.env.API_ORIGIN;
  if (!apiOrigin) {
    if (bundleMode) throw new SnapshotError('--bundle needs API_ORIGIN (see .env.example)');
    return copyBundled('API_ORIGIN is not set');
  }
  const openapi = JSON.parse(await readFile(join(root, 'openapi.json'), 'utf8'));
  const get = createApiGet({ apiOrigin, token: process.env.SNAPSHOT_TOKEN || undefined });
  console.log(`Fetching snapshot from ${new URL(apiOrigin).origin}`);
  const files = await buildSnapshot(get, createValidator(openapi));
  await writeFiles(files);
  console.log(`Wrote ${files.length} files to ${bundleMode ? 'bundled-data' : 'public/data'}/`);
};

main().catch(async (error: unknown) => {
  const message = error instanceof SnapshotError ? error.message : String(error);
  await rm(tmpDir, { recursive: true, force: true });
  if (devMode) {
    if (await exists(join(outDir, 'meta.json'))) {
      console.warn(`Snapshot not updated (${message}). Keeping the last one in public/data/.`);
      return;
    }
    return copyBundled(`API unreachable (${message}) and no earlier snapshot`);
  }
  console.error(`Snapshot failed: ${message}`);
  process.exitCode = 1;
});
