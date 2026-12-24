// name:   what the dropdown shows
// value:  the list of flags in flags.js
// column: the database column for the update snippet, when it is not the value (null: no snippet)
// wiki:   the page of the AzerothCore wiki that describes the flag, with its section after the #
const flagCategories = {
    unit: [
        { name: "npcflag", value: "npcflag", wiki: "creature_template#npcflag" },
        { name: "unit_flags", value: "unit_flags", wiki: "creature_template#unitflags" },
        { name: "unit_flags2", value: "unit_flags2", wiki: "creature_template#unitflags2" },
        { name: "type_flags", value: "type_flags", wiki: "creature_template#typeflags" },
        { name: "flags_extra", value: "flags_extra", wiki: "creature_template#flagsextra" },
        { name: "unit_dynflags", value: "unit_dynflag", wiki: "creature_template#dynamicflags" },
        { name: "mechanic_immune_mask (legacy)", value: "mechanic_immune_mask", wiki: "creature_immunities#mechanicsmask" },
        { name: "spell_school_immune_mask (legacy)", value: "spellschoolmask", column: "spell_school_immune_mask", wiki: "creature_immunities#schoolmask" },
        { name: "racemask", value: "racemask", wiki: "chrraces" },
        { name: "classmask", value: "classmask", wiki: "chrclasses" },
    ],
    immunities: [
        { name: "MechanicsMask", value: "MechanicsMask", wiki: "creature_immunities#mechanicsmask" },
        { name: "SchoolMask", value: "SchoolMask", wiki: "creature_immunities#schoolmask" },
        { name: "DispelTypeMask", value: "DispelTypeMask", wiki: "creature_immunities#dispeltypemask" },
    ],
    gameobject: [
        { name: "GameObjectFlags", value: "gameobjectflags", wiki: "gameobject_template_addon#flags" },
        { name: "GameObjectDynamicLowFlags", value: "gameobjectdynamiclowflags", wiki: "gameobject_template_addon" }
    ],
    spell: [
        { name: "SpellAttr0", value: "spellattr0", wiki: "spell_dbc#attributes" },
        { name: "SpellAttr1", value: "spellattr1", wiki: "spell_dbc#attributesex" },
        { name: "SpellAttr2", value: "spellattr2", wiki: "spell_dbc#attributesex2" },
        { name: "SpellAttr3", value: "spellattr3", wiki: "spell_dbc#attributesex3" },
        { name: "SpellAttr4", value: "spellattr4", wiki: "spell_dbc#attributesex4" },
        { name: "SpellAttr5", value: "spellattr5", wiki: "spell_dbc#attributesex5" },
        { name: "SpellAttr6", value: "spellattr6", wiki: "spell_dbc#attributesex6" },
        { name: "SpellAttr7", value: "spellattr7", wiki: "spell_dbc#attributesex7" },
        { name: "SpellCustomAttr", value: "spellcustomattr", wiki: "spell_custom_attr#attributes" },
        { name: "SpellSchoolMask", value: "spellschoolmask", wiki: "spell_dbc#schoolmask" },
        { name: "DispelMask", value: "dispelmask", wiki: "spell_dbc#dispeltype" },
        { name: "ProcFlag", value: "procflag", wiki: "spell_proc#procflags" },
        { name: "ProcSpellType", value: "procspelltype", wiki: "spell_proc#spelltypemask" },
        { name: "ProcSpellPhase", value: "procspellphase", wiki: "spell_proc#spellphasemask" },
        { name: "ProcHit", value: "prochit", wiki: "spell_proc#hitmask" },
        { name: "ProcAttr", value: "procattr", wiki: "spell_proc#attributesmask" },
        { name: "ProcDisableEffects", value: "procdisableeffects", wiki: "spell_proc#disableeffectsmask" },
        { name: "InterruptFlags", value: "InterruptFlags", wiki: "spell_dbc#interruptflags" },
        { name: "AuraInterruptFlags", value: "AuraInterruptFlags", wiki: "spell_dbc#aurainterruptflags" },
        { name: "ChannelInterruptFlags", value: "ChannelInterruptFlags", wiki: "spell_dbc#channelinterruptflags" },
        { name: "Targets", value: "Targets", wiki: "spell_dbc#targets" },
        { name: "FacingCasterFlags", value: "FacingCasterFlags", wiki: "spell_dbc#facingcasterflags" },
        { name: "ShapeshiftMask / ShapeshiftExclude", value: "ShapeshiftMask", wiki: "spell_dbc#shapeshiftmask" },
        { name: "TargetCreatureType", value: "TargetCreatureType", wiki: "spell_dbc#targetcreaturetype" },
    ],
    quest: [
        { name: "QuestFlags", value: "questflags", wiki: "quest_template#flags" },
        { name: "SpecialFlags", value: "specialflags", wiki: "quest_template_addon#specialflags" }
    ],
    item: [
        { name: "ItemFlags", value: "itemflags", wiki: "item_template#flags" },
        { name: "FlagsExtra", value: "flagsextra", wiki: "item_template#flagsextra" },
        { name: "BagFamily", value: "bagfamily", wiki: "item_template#bagfamily" },
        { name: "FlagsCustom", value: "flagscustom", wiki: "item_template#flagscustom" },
        { name: "ItemFieldFlags (item_instance.flags)", value: "ItemFieldFlags", column: "flags", wiki: "item_instance#flags" },
        // A socket holds a single colour, not an OR-able mask, so there is no update snippet.
        { name: "SocketColor", value: "socketColor", column: null, wiki: "item_template#socketcolor" },
    ],
    smartai: [
        { name: "event_flags", value: "event_flags", wiki: "smart_scripts#eventflags" },
        { name: "Cast flags (SMART_ACTION_CAST)", value: "SmartCastFlags", column: "action_param2", wiki: "smart_scripts#cast-flags" },
    ],
    other: [
        { name: "LootMode (*_loot_template)", value: "LootMode", column: "lootmode", wiki: "loot_template#lootmode" },
        { name: "disables.flags (spell)", value: "disables_flags", column: "flags", wiki: "disables#flags" },
        { name: "npc_spellclick_spells.cast_flags", value: "cast_flags", wiki: "npc_spellclick_spells#castflags" },
    ],
}
