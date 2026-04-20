import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export const RANK_MULTIPLIERS: Record<number, number> = {
  1: 0.25, 2: 0.35, 3: 0.50, 4: 0.65, 5: 0.80, 6: 1.0,
};

export function calcStatAtLevel(
  baseStat: number,
  level: number,
  starRank: number,
  ascensionBonus = 0
): number {
  const multiplier = RANK_MULTIPLIERS[starRank] ?? 1.0;
  return Math.round(baseStat * (level / 60) * multiplier + ascensionBonus);
}

export const RARITIES = ["Common", "Uncommon", "Rare", "Epic", "Legendary"] as const;
export const AFFINITIES = ["Magic", "Force", "Spirit", "Void"] as const;
export const ROLES = ["ATK", "DEF", "HP", "Support"] as const;
export const FACTIONS = [
  "Banner Lords", "High Elves", "Sacred Order", "Barbarians",
  "Ogryn Tribes", "Lizardmen", "Skinwalkers", "Undead Hordes",
  "Dark Elves", "Demonspawn", "Knight Revenant", "Dwarves",
  "Shadowkin", "Sylvan Watchers", "Corrupted", "Nyresan Elves",
] as const;

export const ARENA_RANKS = ["Bronze", "Silver", "Gold", "Platinum", "Diamond", "Mythic"] as const;

export const ARTIFACT_SETS = [
  "Speed", "Lifesteal", "Accuracy", "Resistance", "Perception", "Cruel",
  "Immortal", "Destroy", "Divine", "Offense", "Defense", "HP", "Crit",
  "Fury", "Daze", "Cursed", "Toxic", "Frost", "Frenzy", "Regeneration",
  "Stun", "Reflex", "Immunity", "Shield", "Retaliation", "Avenging",
  "Stalwart", "Deflection", "Resilience", "Savage", "Lethal", "Merciless",
  "Untouchable", "Stoneskin", "Bloodthirst", "Relentless",
] as const;

export const CONTENT_TYPES = [
  "Clan Boss", "Spider", "Dragon", "Fire Knight",
  "Hydra", "Arena", "Ice Golem", "Minotaur", "Custom",
] as const;

export const DUNGEONS = [
  { key: "dragon", label: "Dragon's Lair", maxStage: 25 },
  { key: "iceGolem", label: "Ice Golem's Peak", maxStage: 25 },
  { key: "spider", label: "Spider's Den", maxStage: 25 },
  { key: "fireKnight", label: "Fire Knight's Castle", maxStage: 25 },
  { key: "minotaur", label: "Minotaur's Labyrinth", maxStage: 15 },
  { key: "clanBossDifficulty", label: "Clan Boss", maxStage: 8 },
  { key: "hydraDifficulty", label: "Hydra", maxStage: 6 },
  { key: "demonLord", label: "Demon Lord", maxStage: 20 },
  { key: "sandDevil", label: "Sand Devil's Necropolis", maxStage: 20 },
  { key: "ironTwins", label: "Iron Twins' Fortress", maxStage: 20 },
] as const;

// ─── Gear / Artifact constants ───────────────────────────────────────────────

export const ARTIFACT_SLOTS = [
  { slot: 1, label: "Weapon",  icon: "⚔️",  slotKey: "Weapon",  mainOnly: ["ATK"] },
  { slot: 2, label: "Helmet",  icon: "🪖",  slotKey: "Helmet",  mainOnly: ["HP"] },
  { slot: 3, label: "Shield",  icon: "🛡️",  slotKey: "Shield",  mainOnly: ["DEF"] },
  { slot: 4, label: "Chest",   icon: "🧥",  slotKey: "Chest",   mainOnly: ["ATK%","HP%","DEF%","ACC","RES"] },
  { slot: 5, label: "Boots",   icon: "👢",  slotKey: "Boots",   mainOnly: ["ATK%","HP%","DEF%","SPD"] },
  { slot: 6, label: "Gloves",  icon: "🧤",  slotKey: "Gloves",  mainOnly: ["ATK%","HP%","DEF%","C.RATE","C.DMG"] },
  { slot: 7, label: "Ring",    icon: "💍",  slotKey: null,       mainOnly: ["HP","ATK","DEF"] },
  { slot: 8, label: "Amulet",  icon: "📿",  slotKey: null,       mainOnly: ["HP","ATK","DEF","C.DMG"] },
  { slot: 9, label: "Banner",  icon: "🚩",  slotKey: null,       mainOnly: ["HP","ATK","DEF","ACC","RES"] },
] as const;

const GITHUB_BASE = "https://raw.githubusercontent.com/PatPat1567/RaidShadowLegendsData/master/images";

// Map our set names to the repo's file naming
const SET_FILE_MAP: Record<string, string> = {
  "Speed":       "Speed",
  "Lifesteal":   "Lifesteal",
  "Accuracy":    "Accuracy",
  "Resistance":  "Resistance",
  "Perception":  "Accuracy",       // no separate file, use Accuracy
  "Cruel":       "Offense",
  "Immortal":    "Immortal",
  "Destroy":     "Destroy",
  "Divine":      "Divine",
  "Offense":     "Offense",
  "Defense":     "Defense",
  "HP":          "Life",
  "Crit":        "Critical_Rate",
  "Fury":        "Fury",
  "Daze":        "Daze",
  "Cursed":      "Cursed",
  "Toxic":       "Toxic",
  "Frost":       "Frost",
  "Frenzy":      "Frenzy",
  "Regeneration":"Healing",
  "Stun":        "Stun",
  "Reflex":      "Reflex",
  "Immunity":    "Immunity",
  "Shield":      "Shield",
  "Retaliation": "Retaliation",
  "Avenging":    "Avenging",
  "Stalwart":    "Stalwart",
  "Deflection":  "Defense",
  "Resilience":  "Defense",
  "Savage":      "Savage",
  "Lethal":      "Offense",
  "Merciless":   "Offense",
  "Untouchable": "Immunity",
  "Stoneskin":   "BlockReflectDebuffAndHpAndDef",
  "Bloodthirst": "Lifesteal",
  "Relentless":  "Relentless",
  "Berserker":   "Berserker",
  "Warrior":     "Warrior",
  "Curing":      "Curing",
};

/** Returns the set icon URL (small square icon for the set) */
export function getSetIconUrl(setName: string): string | null {
  const file = SET_FILE_MAP[setName];
  if (!file) return null;
  return `${GITHUB_BASE}/ItemSetIcons/${file}.png`;
}

/** Returns the full artifact image for a specific set + slot combination */
export function getArtifactImageUrl(setName: string, slotKey: string | null): string | null {
  const file = SET_FILE_MAP[setName];
  if (!file || !slotKey) return getSetIconUrl(setName);
  return `${GITHUB_BASE}/ItemSets/${file}_${slotKey}.png`;
}

// Map our faction names to the repo's FactionAccessories file prefix
const FACTION_ACC_MAP: Record<string, string> = {
  "Banner Lords":    "BannerLords",
  "Barbarians":      "Barbarians",
  "Dark Elves":      "DarkElves",
  "Demonspawn":      "Demonspawn",
  "Dwarves":         "Dwarves",
  "High Elves":      "HighElves",
  "Knight Revenant": "KnightsRevenant",
  "Lizardmen":       "LizardMen",
  "Nyresan Elves":   "NyresanElves",
  "Ogryn Tribes":    "OgrynTribes",
  "Orcs":            "Orcs",
  "Sacred Order":    "SacredOrder",
  "Skinwalkers":     "Skinwalkers",
  "Undead Hordes":   "UndeadHordes",
  // fallbacks for unmapped factions
  "Shadowkin":       "DarkElves",
  "Sylvan Watchers": "HighElves",
  "Corrupted":       "KnightsRevenant",
};

// Slot number → accessory type in the repo
const ACC_SLOT_TYPE: Record<number, string> = {
  7: "Ring",
  8: "Pendant",  // repo calls it Pendant, game calls it Amulet
  9: "Banner",
};

/**
 * Returns the faction-specific accessory image for Ring (7), Amulet (8), Banner (9).
 * Falls back to a generic set icon if faction is unknown.
 */
export function getAccessoryImageUrl(slot: number, faction?: string | null): string | null {
  const accType = ACC_SLOT_TYPE[slot];
  if (!accType) return null;
  const factionKey = faction ? FACTION_ACC_MAP[faction] : null;
  if (!factionKey) return null;
  return `${GITHUB_BASE}/FactionAccessories/${factionKey}_${accType}.png`;
}

export const STAT_NAMES = [
  "HP","HP%","ATK","ATK%","DEF","DEF%","SPD","C.RATE","C.DMG","RES","ACC",
] as const;
export type StatName = typeof STAT_NAMES[number];

export const ARTIFACT_QUALITIES = ["Normal","Magic","Rare","Epic","Legendary"] as const;

// Main stat max values at level 16 by quality (Legendary)
// These are community-verified approximate values
export const MAIN_STAT_MAX: Record<StatName, number> = {
  "HP":     7560,
  "HP%":    63,
  "ATK":    490,
  "ATK%":   63,
  "DEF":    490,
  "DEF%":   63,
  "SPD":    45,
  "C.RATE": 42,
  "C.DMG":  84,
  "RES":    96,
  "ACC":    96,
};

// Scale main stat value by artifact level (0-16), linear interpolation
export function scaleMainStat(maxVal: number, artifactLevel: number): number {
  return Math.round(maxVal * (artifactLevel / 16));
}

export interface Artifact {
  id?: number;
  slot: number;
  setName?: string | null;
  quality?: string | null;
  artifactLevel?: number | null; // 0-16
  mainStat?: string | null;
  mainStatValue?: number | null;
  substat1Name?: string | null; substat1Value?: number | null;
  substat2Name?: string | null; substat2Value?: number | null;
  substat3Name?: string | null; substat3Value?: number | null;
  substat4Name?: string | null; substat4Value?: number | null;
}

export interface ChampionBaseStats {
  baseHp: number;
  baseAtk: number;
  baseDef: number;
  baseSpd: number;
  baseCritRate: number;
  baseCritDmg: number;
  baseResistance: number;
  baseAccuracy: number;
}

export interface FinalStats {
  hp: number;
  atk: number;
  def: number;
  spd: number;
  critRate: number;
  critDmg: number;
  resistance: number;
  accuracy: number;
}

/**
 * Full stat calculation:
 * base × level/rank multiplier + flat gear bonuses + percentage gear bonuses
 */
export function calcFinalStats(
  base: ChampionBaseStats,
  level: number,
  starRank: number,
  artifacts: Artifact[],
  ascensionBonus: Partial<FinalStats> = {}
): FinalStats {
  const mult = RANK_MULTIPLIERS[starRank] ?? 1.0;
  const lvlFactor = level / 60;

  // Base at level/rank
  let hp     = Math.round(base.baseHp  * lvlFactor * mult) + (ascensionBonus.hp ?? 0);
  let atk    = Math.round(base.baseAtk * lvlFactor * mult) + (ascensionBonus.atk ?? 0);
  let def    = Math.round(base.baseDef * lvlFactor * mult) + (ascensionBonus.def ?? 0);
  let spd    = base.baseSpd + (ascensionBonus.spd ?? 0);
  let cRate  = base.baseCritRate + (ascensionBonus.critRate ?? 0);
  let cDmg   = base.baseCritDmg + (ascensionBonus.critDmg ?? 0);
  let res    = base.baseResistance + (ascensionBonus.resistance ?? 0);
  let acc    = base.baseAccuracy + (ascensionBonus.accuracy ?? 0);

  // Percentage bonuses accumulate first, then apply to base
  let hpPct = 0, atkPct = 0, defPct = 0;

  for (const art of artifacts) {
    const allStats: Array<[string | null | undefined, number | null | undefined]> = [
      [art.mainStat, art.mainStatValue],
      [art.substat1Name, art.substat1Value],
      [art.substat2Name, art.substat2Value],
      [art.substat3Name, art.substat3Value],
      [art.substat4Name, art.substat4Value],
    ];

    for (const [name, val] of allStats) {
      if (!name || val == null) continue;
      const v = Number(val);
      switch (name) {
        case "HP":     hp  += v; break;
        case "HP%":    hpPct  += v; break;
        case "ATK":    atk += v; break;
        case "ATK%":   atkPct += v; break;
        case "DEF":    def += v; break;
        case "DEF%":   defPct += v; break;
        case "SPD":    spd += v; break;
        case "C.RATE": cRate += v; break;
        case "C.DMG":  cDmg  += v; break;
        case "RES":    res  += v; break;
        case "ACC":    acc  += v; break;
      }
    }
  }

  // Apply percentage bonuses to the base-at-level values
  const baseHpAtLevel  = Math.round(base.baseHp  * lvlFactor * mult);
  const baseAtkAtLevel = Math.round(base.baseAtk * lvlFactor * mult);
  const baseDefAtLevel = Math.round(base.baseDef * lvlFactor * mult);

  hp  += Math.round(baseHpAtLevel  * hpPct  / 100);
  atk += Math.round(baseAtkAtLevel * atkPct / 100);
  def += Math.round(baseDefAtLevel * defPct / 100);

  return {
    hp:         Math.round(hp),
    atk:        Math.round(atk),
    def:        Math.round(def),
    spd:        Math.round(spd),
    critRate:   Math.round(cRate * 10) / 10,
    critDmg:    Math.round(cDmg  * 10) / 10,
    resistance: Math.round(res),
    accuracy:   Math.round(acc),
  };
}

export const RARITY_COLORS: Record<string, string> = {
  Common: "#9e9e9e",
  Uncommon: "#4caf50",
  Rare: "#2196f3",
  Epic: "#9c27b0",
  Legendary: "#ff9800",
};

export const FACTION_COLORS: Record<string, string> = {
  "Banner Lords": "#1565c0",
  "High Elves": "#00897b",
  "Sacred Order": "#f9a825",
  "Barbarians": "#bf360c",
  "Ogryn Tribes": "#558b2f",
  "Lizardmen": "#2e7d32",
  "Skinwalkers": "#6d4c41",
  "Undead Hordes": "#37474f",
  "Dark Elves": "#6a1b9a",
  "Demonspawn": "#b71c1c",
  "Knight Revenant": "#4a148c",
  "Dwarves": "#e65100",
  "Shadowkin": "#1a237e",
  "Sylvan Watchers": "#1b5e20",
  "Corrupted": "#880e4f",
  "Nyresan Elves": "#0d47a1",
};
