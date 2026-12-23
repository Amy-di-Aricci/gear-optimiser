// Presentation and game rules the API doesn't carry yet, keyed by Blizzard's
// playable class and specialization IDs (the IDs the API returns). Class and
// spec names, roles, main stats and weapon types come from the API.
// A class or spec missing here still works, with a placeholder icon; a class
// without an armor type sees no armor.
import { EArmorType } from '../types/items';

const ICONS = 'https://wow.zamimg.com/images/wow/icons';

export const CLASS_INFO: Record<number, { armorType: EArmorType; icon: string }> = {
  1: { armorType: EArmorType.PLATE, icon: `${ICONS}/medium/classicon_warrior.jpg` }, // Warrior
  2: { armorType: EArmorType.PLATE, icon: `${ICONS}/medium/classicon_paladin.jpg` }, // Paladin
  3: { armorType: EArmorType.MAIL, icon: `${ICONS}/medium/classicon_hunter.jpg` }, // Hunter
  4: { armorType: EArmorType.LEATHER, icon: `${ICONS}/medium/classicon_rogue.jpg` }, // Rogue
  5: { armorType: EArmorType.CLOTH, icon: `${ICONS}/medium/classicon_priest.jpg` }, // Priest
  6: { armorType: EArmorType.PLATE, icon: `${ICONS}/medium/spell_deathknight_classicon.jpg` }, // Death Knight
  7: { armorType: EArmorType.MAIL, icon: `${ICONS}/medium/classicon_shaman.jpg` }, // Shaman
  8: { armorType: EArmorType.CLOTH, icon: `${ICONS}/medium/classicon_mage.jpg` }, // Mage
  9: { armorType: EArmorType.CLOTH, icon: `${ICONS}/medium/classicon_warlock.jpg` }, // Warlock
  10: { armorType: EArmorType.LEATHER, icon: `${ICONS}/medium/classicon_monk.jpg` }, // Monk
  11: { armorType: EArmorType.LEATHER, icon: `${ICONS}/medium/classicon_druid.jpg` }, // Druid
  12: { armorType: EArmorType.LEATHER, icon: `${ICONS}/medium/classicon_demonhunter.jpg` }, // Demon Hunter
  13: { armorType: EArmorType.MAIL, icon: `${ICONS}/medium/classicon_evoker.jpg` }, // Evoker
};

export const SPEC_ICONS: Record<number, string> = {
  62: `${ICONS}/medium/spell_holy_magicalsentry.jpg`, // Arcane
  63: `${ICONS}/medium/spell_fire_firebolt02.jpg`, // Fire
  64: `${ICONS}/medium/spell_frost_frostbolt02.jpg`, // Frost
  65: `${ICONS}/medium/spell_holy_holybolt.jpg`, // Holy
  66: `${ICONS}/large/ability_paladin_shieldofthetemplar.jpg`, // Protection
  70: `${ICONS}/medium/spell_holy_auraoflight.jpg`, // Retribution
  71: `${ICONS}/medium/ability_warrior_savageblow.jpg`, // Arms
  72: `${ICONS}/medium/ability_warrior_innerrage.jpg`, // Fury
  73: `${ICONS}/medium/ability_warrior_defensivestance.jpg`, // Protection
  102: `${ICONS}/medium/spell_nature_starfall.jpg`, // Balance
  103: `${ICONS}/medium/ability_druid_catform.jpg`, // Feral
  104: `${ICONS}/medium/ability_racial_bearform.jpg`, // Guardian
  105: `${ICONS}/medium/spell_nature_healingtouch.jpg`, // Restoration
  250: `${ICONS}/medium/spell_deathknight_bloodpresence.jpg`, // Blood
  251: `${ICONS}/medium/spell_deathknight_frostpresence.jpg`, // Frost
  252: `${ICONS}/medium/spell_deathknight_unholypresence.jpg`, // Unholy
  253: `${ICONS}/medium/ability_hunter_bestialdiscipline.jpg`, // Beast Mastery
  254: `${ICONS}/medium/ability_hunter_focusedaim.jpg`, // Marksmanship
  255: `${ICONS}/medium/ability_hunter_camouflage.jpg`, // Survival
  256: `${ICONS}/large/spell_holy_powerwordshield.jpg`, // Discipline
  257: `${ICONS}/medium/spell_holy_guardianspirit.jpg`, // Holy
  258: `${ICONS}/medium/spell_shadow_shadowwordpain.jpg`, // Shadow
  259: `${ICONS}/large/ability_rogue_deadlybrew.jpg`, // Assassination
  260: `${ICONS}/large/ability_rogue_waylay.jpg`, // Outlaw
  261: `${ICONS}/medium/ability_stealth.jpg`, // Subtlety
  262: `${ICONS}/large/spell_nature_lightning.jpg`, // Elemental
  263: `${ICONS}/medium/spell_shaman_improvedstormstrike.jpg`, // Enhancement
  264: `${ICONS}/medium/spell_nature_healingwavegreater.jpg`, // Restoration
  265: `${ICONS}/large/spell_shadow_deathcoil.jpg`, // Affliction
  266: `${ICONS}/medium/spell_shadow_metamorphosis.jpg`, // Demonology
  267: `${ICONS}/medium/spell_shadow_rainoffire.jpg`, // Destruction
  268: `${ICONS}/medium/spell_monk_brewmaster_spec.jpg`, // Brewmaster
  269: `${ICONS}/medium/spell_monk_windwalker_spec.jpg`, // Windwalker
  270: `${ICONS}/medium/spell_monk_mistweaver_spec.jpg`, // Mistweaver
  577: `${ICONS}/medium/ability_demonhunter_specdps.jpg`, // Havoc
  581: `${ICONS}/medium/ability_demonhunter_spectank.jpg`, // Vengeance
  1467: `${ICONS}/medium/classicon_evoker_devastation.jpg`, // Devastation
  1468: `${ICONS}/medium/classicon_evoker_preservation.jpg`, // Preservation
  1473: `${ICONS}/medium/classicon_evoker_augmentation.jpg`, // Augmentation
  1480: `${ICONS}/medium/classicon_demonhunter_void.jpg`, // Devourer
};

/** Shown for a class or spec that has no icon here yet. */
export const UNKNOWN_ICON = `${ICONS}/medium/inv_misc_questionmark.jpg`;
