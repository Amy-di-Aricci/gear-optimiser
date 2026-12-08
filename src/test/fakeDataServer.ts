// Stubs global fetch to serve fake /data/ files, like the CDN would.
import { vi } from 'vitest';

export const serveDataFiles = (initialFiles: Record<string, unknown>) => {
  const files = { ...initialFiles };
  const requests: string[] = [];
  const fetchMock = vi.fn(async (input: RequestInfo | URL) => {
    const url = String(input);
    requests.push(url);
    const name = url.replace(/^\/data\//, '');
    if (!(name in files)) {
      return new Response('not found', { status: 404 });
    }
    return new Response(JSON.stringify(files[name]), { status: 200 });
  });
  vi.stubGlobal('fetch', fetchMock);
  return {
    requests,
    /** Simulates a new deploy: replaces or removes files. */
    deploy: (changes: Record<string, unknown | undefined>) => {
      for (const [name, contents] of Object.entries(changes)) {
        if (contents === undefined) delete files[name];
        else files[name] = contents;
      }
    },
  };
};
