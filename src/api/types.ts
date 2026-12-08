// Short names for the API types generated from openapi.json (`npm run gen:api`).
// Never hand-write API types: change the API's DTOs, copy its openapi.json
// here and regenerate.
import type { components, operations } from './schema.gen.ts';

type Schemas = components['schemas'];

export type TApiMeta = Schemas['MetaDto'];
export type TApiExpansion = Schemas['ExpansionDto'];
export type TApiSeason = Schemas['SeasonDto'];
export type TApiSeasonDetail = Schemas['SeasonDetailDto'];
export type TApiInstance = Schemas['InstanceDto'];
export type TApiRaidBoss = Schemas['RaidBossDto'];
export type TApiCharacterClass = Schemas['CharacterClassDto'];
export type TApiSpec = Schemas['SpecDto'];
export type TApiItem =
  operations['GameDataController_getSeasonItems']['responses'][200]['content']['application/json'][number];
