// Shapes of the static data files that `npm run snapshot` writes to
// public/data/ and the app reads from /data/. Built from the generated API
// types, so a contract change shows up here too.
import type { TApiCharacterClass, TApiExpansion, TApiSeasonDetail } from './types.ts';

/** Contents of `/data/meta.json`. File names are relative to `/data/`. */
export type TSnapshotMeta = {
  dataVersion: number;
  currentSeason: string | null;
  generatedAt: string;
  files: {
    common: string;
    seasons: Record<string, string>;
  };
};

/** Contents of `/data/common.<hash>.json`. */
export type TSnapshotCommon = {
  expansions: TApiExpansion[];
  seasons: TApiSeasonDetail[];
  classes: TApiCharacterClass[];
};
