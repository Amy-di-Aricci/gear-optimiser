import type { TApiCharacterClass, TApiSpec } from '../api/types';

/** A playable class with its specs, from the data files (API: GET /api/specs). */
export type TCharacterClass = TApiCharacterClass;
/** A spec: role, main stat and usable weapon/offhand types. */
export type TCharacterSpec = TApiSpec;
