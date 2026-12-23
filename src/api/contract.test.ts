// The item types use hand-written enums because the UI uses them as
// constants. This checks they hold exactly the values openapi.json allows,
// so a new weapon type or slot in the API fails here instead of being
// silently filtered out.
import { describe, expect, it } from 'vitest';
import openapi from '../../openapi.json';
import {
  EArmorType,
  EItemSlot,
  EMainStat,
  EOffhandType,
  ESecondaryStat,
  EWeaponType,
} from '../types/items';
import { ERole } from '../types/roles';

type TSchema = { enum?: string[]; properties?: Record<string, TSchema> };
const schemas = openapi.components.schemas as Record<string, TSchema>;
const apiEnum = (name: string) => [...(schemas[name].enum ?? [])].sort();
const values = (e: Record<string, string>) => Object.values(e).sort();

describe('item enums match openapi.json', () => {
  it.each([
    ['ArmorType', EArmorType],
    ['WeaponType', EWeaponType],
    ['OffhandType', EOffhandType],
    ['MainStat', EMainStat],
    ['SecondaryStat', ESecondaryStat],
    ['Role', ERole],
  ])('%s', (name, tsEnum) => {
    expect(values(tsEnum)).toEqual(apiEnum(name));
  });

  it('EItemSlot covers every slot the API uses', () => {
    // Offhand and trinket items declare their single slot inline.
    const inlineSlots = ['OffhandItemDto', 'TrinketItemDto'].flatMap(
      (dto) => schemas[dto].properties?.slot.enum ?? [],
    );
    const apiSlots = ['ArmorSlot', 'WeaponSlot', 'MiscSlot'].flatMap(apiEnum);
    expect(values(EItemSlot)).toEqual([...apiSlots, ...inlineSlots].sort());
  });
});
