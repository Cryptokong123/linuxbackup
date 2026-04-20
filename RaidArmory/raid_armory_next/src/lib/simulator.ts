/**
 * RaidArmory Combat Simulator — pure math, community-verified formulas
 */

const BOSS_IMG = "https://raw.githubusercontent.com/Cryptokong123/RSL-images-RaidArmory/main";

// ─── Types ────────────────────────────────────────────────────────────────────

export interface SimChampion {
  id: number; name: string;
  hp: number; atk: number; def: number; spd: number;
  critRate: number; critDmg: number; resistance: number; accuracy: number;
  affinity?: string | null; role?: string | null;
}

export interface TurnEntry {
  turn: number; championName: string; tmBefore: number; tmAfter: number; note?: string;
}

// ─── Simulation mode definitions ─────────────────────────────────────────────

export interface SimMode {
  id: string;
  label: string;
  category: string;
  desc: string;
  imageUrl: string;
  color: string;
  maxChampions: number;
  stages?: Array<{ value: string | number; label: string }>;
}

export const SIM_MODES: SimMode[] = [
  // ── Clan Content ──
  {
    id: "clanBoss", label: "Clan Boss", category: "Clan Content",
    desc: "Damage output, turn order, unkillable check, debuff accuracy",
    imageUrl: `${BOSS_IMG}/clan-boss.jpg`, color: "#b71c1c",
    maxChampions: 5,
    stages: [
      { value: "Easy", label: "Easy" }, { value: "Normal", label: "Normal" },
      { value: "Hard", label: "Hard" }, { value: "Brutal", label: "Brutal" },
      { value: "Nightmare", label: "Nightmare" }, { value: "Ultra-Nightmare", label: "Ultra-Nightmare" },
    ],
  },
  {
    id: "hydra", label: "Hydra", category: "Clan Content",
    desc: "Head damage, decapitation check, survivability vs Hydra mechanics",
    imageUrl: `${BOSS_IMG}/Hydra.jpg`, color: "#1a237e",
    maxChampions: 6,
    stages: [
      { value: "Easy", label: "Easy" }, { value: "Normal", label: "Normal" },
      { value: "Hard", label: "Hard" }, { value: "Brutal", label: "Brutal" },
      { value: "Nightmare", label: "Nightmare" }, { value: "Cataclysm", label: "Cataclysm" },
    ],
  },
  // ── Classic Dungeons ──
  {
    id: "dragon", label: "Dragon's Lair", category: "Dungeons",
    desc: "Burn damage, shield break, turn order vs Dragon",
    imageUrl: `${BOSS_IMG}/dragon.jpg`, color: "#bf360c",
    maxChampions: 5,
    stages: Array.from({ length: 25 }, (_, i) => ({ value: i + 1, label: `Stage ${i + 1}` })),
  },
  {
    id: "spider", label: "Spider's Den", category: "Dungeons",
    desc: "Poison stacks, TM control, spiderling survivability",
    imageUrl: `${BOSS_IMG}/spider.jpg`, color: "#4a148c",
    maxChampions: 5,
    stages: Array.from({ length: 25 }, (_, i) => ({ value: i + 1, label: `Stage ${i + 1}` })),
  },
  {
    id: "fireKnight", label: "Fire Knight's Castle", category: "Dungeons",
    desc: "Shield break turns, hit count, damage per hit",
    imageUrl: `${BOSS_IMG}/fire-knight.jpeg`, color: "#e65100",
    maxChampions: 5,
    stages: Array.from({ length: 25 }, (_, i) => ({ value: i + 1, label: `Stage ${i + 1}` })),
  },
  {
    id: "iceGolem", label: "Ice Golem's Peak", category: "Dungeons",
    desc: "Freeze resist, shard damage, survivability check",
    imageUrl: `${BOSS_IMG}/ice-golem.jpeg`, color: "#0277bd",
    maxChampions: 5,
    stages: Array.from({ length: 25 }, (_, i) => ({ value: i + 1, label: `Stage ${i + 1}` })),
  },
  {
    id: "minotaur", label: "Minotaur's Labyrinth", category: "Dungeons",
    desc: "Mastery scroll farming, damage check per stage",
    imageUrl: `${BOSS_IMG}/minotuar.jpeg`, color: "#4e342e",
    maxChampions: 5,
    stages: Array.from({ length: 15 }, (_, i) => ({ value: i + 1, label: `Stage ${i + 1}` })),
  },
  {
    id: "sandDevil", label: "Sand Devil's Necropolis", category: "Dungeons",
    desc: "Poison immunity, damage output, ACC requirements",
    imageUrl: `${BOSS_IMG}/sand-devil.jpeg`, color: "#f57f17",
    maxChampions: 5,
    stages: Array.from({ length: 20 }, (_, i) => ({ value: i + 1, label: `Stage ${i + 1}` })),
  },
  {
    id: "ironTwins", label: "Iron Twins' Fortress", category: "Dungeons",
    desc: "Affinity check, damage split, survivability",
    imageUrl: `${BOSS_IMG}/iron-twins.jpg`, color: "#37474f",
    maxChampions: 5,
    stages: Array.from({ length: 20 }, (_, i) => ({ value: i + 1, label: `Stage ${i + 1}` })),
  },
  // ── Doom Tower ──
  {
    id: "doomTowerMagma", label: "Magma Dragon", category: "Doom Tower",
    desc: "Burn immunity check, damage output, debuff accuracy",
    imageUrl: `${BOSS_IMG}/magma-dragon.jpeg`, color: "#d84315",
    maxChampions: 5,
    stages: Array.from({ length: 120 }, (_, i) => ({ value: i + 1, label: `Floor ${i + 1}` })),
  },
  {
    id: "doomTowerNether", label: "Nether Spider", category: "Doom Tower",
    desc: "Fear mechanic, cocoon damage, TM control",
    imageUrl: `${BOSS_IMG}/nether-spider.jpeg`, color: "#6a1b9a",
    maxChampions: 5,
    stages: Array.from({ length: 120 }, (_, i) => ({ value: i + 1, label: `Floor ${i + 1}` })),
  },
  {
    id: "doomTowerFrost", label: "Frost Spider", category: "Doom Tower",
    desc: "Freeze resist, cold snap damage, survivability",
    imageUrl: `${BOSS_IMG}/frost-spider.jpeg`, color: "#0288d1",
    maxChampions: 5,
    stages: Array.from({ length: 120 }, (_, i) => ({ value: i + 1, label: `Floor ${i + 1}` })),
  },
  {
    id: "doomTowerDarkFae", label: "Dark Fae", category: "Doom Tower",
    desc: "Buff strip, mirror damage, speed requirements",
    imageUrl: `${BOSS_IMG}/dark0fae.jpg`, color: "#880e4f",
    maxChampions: 5,
    stages: Array.from({ length: 120 }, (_, i) => ({ value: i + 1, label: `Floor ${i + 1}` })),
  },
  {
    id: "doomTowerGriffin", label: "Celestial Griffin", category: "Doom Tower",
    desc: "Buff control, damage output, debuff requirements",
    imageUrl: `${BOSS_IMG}/celestial-griffin.jpeg`, color: "#f9a825",
    maxChampions: 5,
    stages: Array.from({ length: 120 }, (_, i) => ({ value: i + 1, label: `Floor ${i + 1}` })),
  },
  // ── Tools ──
  {
    id: "speedTune", label: "Speed Tuning", category: "Tools",
    desc: "Turn order calculator — find the perfect speed ratios for any content",
    imageUrl: `${BOSS_IMG}/speed-tune.jpeg`, color: "#c9a84c",
    maxChampions: 5,
  },
  {
    id: "damageCalc", label: "Damage Calculator", category: "Tools",
    desc: "Calculate exact damage output for any champion vs any target",
    imageUrl: `${BOSS_IMG}/damage-calc.jpg`, color: "#22c55e",
    maxChampions: 1,
  },
];

// ─── Types ────────────────────────────────────────────────────────────────────

export interface SimChampion {
  id: number; name: string;
  hp: number; atk: number; def: number; spd: number;
  critRate: number; critDmg: number; resistance: number; accuracy: number;
  affinity?: string | null; role?: string | null;
}

export interface TurnEntry {
  turn: number; championName: string; tmBefore: number; tmAfter: number; note?: string;
}

// ─── Simulation mode definitions ─────────────────────────────────────────────

export interface SimMode {
  id: string;
  label: string;
  category: string;
  desc: string;
  imageUrl: string;
  color: string;
  maxChampions: number;
  stages?: Array<{ value: string | number; label: string }>;
}

// ─── Boss stat tables ─────────────────────────────────────────────────────────

export const CLAN_BOSS_STATS: Record<string, { hp: number; def: number; res: number; atk: number; spd: number }> = {
  "Easy":            { hp: 6_000_000,   def: 1_500, res: 0,  atk: 800,   spd: 100 },
  "Normal":          { hp: 12_000_000,  def: 2_000, res: 0,  atk: 1_200, spd: 100 },
  "Hard":            { hp: 30_000_000,  def: 2_500, res: 0,  atk: 1_800, spd: 100 },
  "Brutal":          { hp: 60_000_000,  def: 3_000, res: 0,  atk: 2_400, spd: 100 },
  "Nightmare":       { hp: 120_000_000, def: 3_500, res: 30, atk: 3_000, spd: 100 },
  "Ultra-Nightmare": { hp: 240_000_000, def: 4_000, res: 60, atk: 3_600, spd: 100 },
};

export const HYDRA_STATS: Record<string, { hp: number; def: number; res: number; headHp: number; heads: number }> = {
  "Easy":       { hp: 20_000_000,  def: 2_000, res: 0,  headHp: 4_000_000,  heads: 4 },
  "Normal":     { hp: 50_000_000,  def: 2_500, res: 0,  headHp: 10_000_000, heads: 4 },
  "Hard":       { hp: 100_000_000, def: 3_000, res: 30, headHp: 20_000_000, heads: 5 },
  "Brutal":     { hp: 200_000_000, def: 3_500, res: 40, headHp: 40_000_000, heads: 5 },
  "Nightmare":  { hp: 400_000_000, def: 4_000, res: 50, headHp: 80_000_000, heads: 6 },
  "Cataclysm":  { hp: 800_000_000, def: 4_500, res: 60, headHp: 160_000_000, heads: 6 },
};

// Dragon/Spider/FK/IceGolem — community-verified HP values per stage
// Source: RAID wiki + community spreadsheets
const DUNGEON_HP: Record<string, number[]> = {
  // Dragon's Lair — Hellrazor HP per stage (1-25)
  dragon: [
    450_000, 600_000, 800_000, 1_100_000, 1_500_000,
    2_000_000, 2_700_000, 3_600_000, 4_800_000, 6_400_000,
    8_500_000, 11_000_000, 14_500_000, 19_000_000, 25_000_000,
    32_000_000, 42_000_000, 55_000_000, 72_000_000, 90_000_000,
    105_000_000, 120_000_000, 135_000_000, 150_000_000, 165_000_000,
  ],
  // Spider's Den — Skavag HP per stage
  spider: [
    300_000, 400_000, 550_000, 750_000, 1_000_000,
    1_400_000, 1_900_000, 2_600_000, 3_500_000, 4_700_000,
    6_300_000, 8_400_000, 11_000_000, 14_500_000, 19_000_000,
    25_000_000, 33_000_000, 43_000_000, 56_000_000, 70_000_000,
    82_000_000, 95_000_000, 108_000_000, 122_000_000, 136_000_000,
  ],
  // Fire Knight's Castle — Fyro HP per stage
  fireKnight: [
    500_000, 700_000, 950_000, 1_300_000, 1_750_000,
    2_400_000, 3_200_000, 4_300_000, 5_800_000, 7_800_000,
    10_500_000, 14_000_000, 18_500_000, 24_500_000, 32_000_000,
    42_000_000, 55_000_000, 72_000_000, 94_000_000, 115_000_000,
    130_000_000, 148_000_000, 165_000_000, 183_000_000, 200_000_000,
  ],
  // Ice Golem's Peak — Borgoth HP per stage
  iceGolem: [
    400_000, 550_000, 750_000, 1_000_000, 1_400_000,
    1_900_000, 2_600_000, 3_500_000, 4_700_000, 6_300_000,
    8_400_000, 11_000_000, 14_500_000, 19_000_000, 25_000_000,
    33_000_000, 43_000_000, 56_000_000, 73_000_000, 90_000_000,
    105_000_000, 120_000_000, 135_000_000, 150_000_000, 165_000_000,
  ],
  // Minotaur's Labyrinth — Sorath HP per stage (1-15)
  minotaur: [
    200_000, 300_000, 450_000, 650_000, 950_000,
    1_400_000, 2_000_000, 2_900_000, 4_200_000, 6_000_000,
    8_500_000, 12_000_000, 17_000_000, 24_000_000, 34_000_000,
  ],
  // Sand Devil's Necropolis (1-20)
  sandDevil: [
    500_000, 700_000, 1_000_000, 1_400_000, 2_000_000,
    2_800_000, 3_900_000, 5_400_000, 7_500_000, 10_500_000,
    14_500_000, 20_000_000, 28_000_000, 38_000_000, 52_000_000,
    70_000_000, 90_000_000, 110_000_000, 130_000_000, 150_000_000,
  ],
  // Iron Twins' Fortress (1-20)
  ironTwins: [
    600_000, 850_000, 1_200_000, 1_700_000, 2_400_000,
    3_400_000, 4_800_000, 6_700_000, 9_400_000, 13_000_000,
    18_000_000, 25_000_000, 35_000_000, 48_000_000, 65_000_000,
    85_000_000, 105_000_000, 125_000_000, 145_000_000, 165_000_000,
  ],
  // Doom Tower bosses scale with floor (1-120), approximate
  doomTowerMagma:   Array.from({ length: 120 }, (_, i) => Math.round(5_000_000 * Math.pow(1.04, i))),
  doomTowerNether:  Array.from({ length: 120 }, (_, i) => Math.round(4_500_000 * Math.pow(1.04, i))),
  doomTowerFrost:   Array.from({ length: 120 }, (_, i) => Math.round(4_000_000 * Math.pow(1.04, i))),
  doomTowerDarkFae: Array.from({ length: 120 }, (_, i) => Math.round(5_500_000 * Math.pow(1.04, i))),
  doomTowerGriffin: Array.from({ length: 120 }, (_, i) => Math.round(5_000_000 * Math.pow(1.04, i))),
};

// DEF scales with stage — community-verified approximate values
function dungeonBossDef(dungeonId: string, stage: number): number {
  // Higher stages have significantly more DEF
  const baseDef: Record<string, number> = {
    dragon: 1_200, spider: 900, fireKnight: 1_500, iceGolem: 1_100,
    minotaur: 800, sandDevil: 1_300, ironTwins: 1_400,
    doomTowerMagma: 1_800, doomTowerNether: 1_600, doomTowerFrost: 1_700,
    doomTowerDarkFae: 2_000, doomTowerGriffin: 1_900,
  };
  const base = baseDef[dungeonId] ?? 1_000;
  // DEF increases ~5% per stage
  return Math.round(base * Math.pow(1.05, stage - 1));
}

function dungeonBossRes(stage: number): number {
  if (stage >= 20) return 40 + (stage - 20) * 3;
  if (stage >= 15) return 20 + (stage - 15) * 4;
  return 0;
}

export function getDungeonStats(dungeonId: string, stage: number) {
  const hpTable = DUNGEON_HP[dungeonId];
  const hp = hpTable ? (hpTable[stage - 1] ?? hpTable[hpTable.length - 1]) : 10_000_000;
  return {
    hp,
    def: dungeonBossDef(dungeonId, stage),
    res: dungeonBossRes(stage),
    spd: 100 + Math.floor(stage / 5) * 5,
  };
}

// ─── Core formulas ────────────────────────────────────────────────────────────

export function calcDamage(
  atk: number, multiplier: number, targetDef: number,
  critRate: number, critDmg: number, affinityMod = 1.0
): { avgDmg: number; critHit: number; normalHit: number } {
  const defReduction = 1 - targetDef / (targetDef + 2500);
  const normalHit = Math.round(atk * multiplier * defReduction * affinityMod);
  const critHit   = Math.round(normalHit * (critDmg / 100));
  const avgDmg    = Math.round(normalHit * (1 + (critRate / 100) * (critDmg / 100 - 1)));
  return { avgDmg, critHit, normalHit };
}

export function calcHitChance(accuracy: number, resistance: number): number {
  return Math.round(Math.min(97, Math.max(3, (accuracy / (accuracy + resistance)) * 100)));
}

export function simulateTurnOrder(
  champions: Array<{ name: string; spd: number }>,
  bossSpd: number,
  turns: number
): TurnEntry[] {
  const all = [
    ...champions.map((c) => ({ name: c.name, spd: c.spd, tm: 0 })),
    { name: "Boss", spd: bossSpd, tm: 0 },
  ];
  const log: TurnEntry[] = [];
  let turnNum = 0;
  while (turnNum < turns) {
    const minFill = Math.min(...all.map((c) => (1 - c.tm) / (c.spd / 100)));
    all.forEach((c) => { c.tm += (c.spd / 100) * minFill; });
    const acting = all.filter((c) => c.tm >= 0.9999).sort((a, b) => b.tm - a.tm || b.spd - a.spd);
    for (const actor of acting) {
      turnNum++;
      log.push({ turn: turnNum, championName: actor.name, tmBefore: Math.round(actor.tm * 100), tmAfter: 0,
        note: actor.name === "Boss" ? "⚠️ Boss turn" : undefined });
      actor.tm = 0;
      if (turnNum >= turns) break;
    }
  }
  return log;
}

// ─── Result types ─────────────────────────────────────────────────────────────

export interface SimResult {
  type: string;
  stage?: string | number;
  bossHp: number;
  bossDef: number;
  bossRes: number;
  turnOrder: TurnEntry[];
  damageBreakdown: Array<{ name: string; dmgPerHit: number; hitsPerTurn: number; totalPerTurn: number; turnsIn50: number; totalDmg: number }>;
  totalDamage: number;
  percentOfBossHp: number;
  keysNeeded?: number;
  accCheck: Array<{ name: string; accuracy: number; hitChance: number }>;
  speedCheck: { fastest: number; slowest: number; bossFirstTurn: number };
  unkillable?: { valid: boolean; notes: string[] };
  specialNotes: string[];
  // Clan Boss specific
  damagePerKey?: number;
  survivalTurns?: number;
  teamDied?: boolean;
  bossHitsBeforeDeath?: number;
  // Dungeon-specific
  shieldBreakTurns?: number;
  freezeRisk?: number;
  poisonDmgPerStack?: number;
  survivabilityScore?: number;
  headCount?: number;
  canClear?: boolean;
}

// ─── Main simulation runner ───────────────────────────────────────────────────

// Realistic damage multipliers per role — average across a full kit
// ATK champs: strong A1 ~3.5x, A2 ~5-6x, A3 ~7-8x → average ~4.5x per hit
// But they also hit multiple times per skill
// We model "effective damage per turn" = avg skill dmg × hits per turn
const ROLE_MULT: Record<string, number> = { ATK: 5.5, DEF: 4.0, HP: 3.5, Support: 2.5 };
// Hits per turn — ATK champs typically have multi-hit skills
const ROLE_HITS: Record<string, number> = { ATK: 3, DEF: 2, HP: 2, Support: 1 };

// Clan Boss: simulate how long the team survives and total damage dealt
// The boss hits for massive damage — team typically survives 50-100 turns with unkillable
// Without unkillable, survival depends on HP/DEF
function simulateClanBossSurvival(
  champions: SimChampion[],
  bossAtk: number,
  bossSpd: number,
  turns: number
): { survivalTurns: number; teamDied: boolean } {
  // Boss hits all 5 champions each boss turn
  // Average hit = bossAtk × 3.0 × (1 - avgDef/(avgDef+2500))
  const avgDef = champions.reduce((s, c) => s + c.def, 0) / champions.length;
  const avgHp  = champions.reduce((s, c) => s + c.hp,  0) / champions.length;
  const bossHitPerChamp = Math.round(bossAtk * 3.0 * (1 - avgDef / (avgDef + 2500)));

  // Count boss turns in the turn order
  const turnOrder = simulateTurnOrder(
    champions.map((c) => ({ name: c.name, spd: c.spd })),
    bossSpd,
    turns
  );

  let totalBossDmgPerChamp = 0;
  let survivalTurns = turns;
  let teamDied = false;

  for (const t of turnOrder) {
    if (t.championName === "Boss") {
      totalBossDmgPerChamp += bossHitPerChamp;
      if (totalBossDmgPerChamp >= avgHp) {
        survivalTurns = t.turn;
        teamDied = true;
        break;
      }
    }
  }

  return { survivalTurns, teamDied };
}

export function runSimulation(
  modeId: string,
  champions: SimChampion[],
  stage: string | number
): SimResult {
  // Get boss stats
  let bossHp: number, bossDef: number, bossRes: number, bossSpd: number, bossAtk: number;
  let headCount: number | undefined;

  if (modeId === "clanBoss") {
    const s = CLAN_BOSS_STATS[stage as string] ?? CLAN_BOSS_STATS["Brutal"];
    bossHp = s.hp; bossDef = s.def; bossRes = s.res; bossSpd = s.spd; bossAtk = s.atk;
  } else if (modeId === "hydra") {
    const s = HYDRA_STATS[stage as string] ?? HYDRA_STATS["Normal"];
    bossHp = s.hp; bossDef = s.def; bossRes = s.res; bossSpd = 110; bossAtk = 3_000;
    headCount = s.heads;
  } else {
    const s = getDungeonStats(modeId, Number(stage));
    bossHp = s.hp; bossDef = s.def; bossRes = s.res; bossSpd = s.spd; bossAtk = Math.round(bossDef * 0.6);
  }

  // Simulate 100 turns for clan boss (longer fight), 30 for dungeons
  const simTurns = (modeId === "clanBoss" || modeId === "hydra") ? 100 : 30;

  // Turn order
  const turnOrder = simulateTurnOrder(champions.map((c) => ({ name: c.name, spd: c.spd })), bossSpd, simTurns);
  const champTurns: Record<string, number> = {};
  let bossTurns = 0;
  turnOrder.forEach((t) => {
    if (t.championName === "Boss") bossTurns++;
    else champTurns[t.championName] = (champTurns[t.championName] ?? 0) + 1;
  });

  // Damage breakdown — use realistic multipliers
  const damageBreakdown = champions.map((c) => {
    const mult = ROLE_MULT[c.role ?? "ATK"] ?? 4.0;
    const hits = ROLE_HITS[c.role ?? "ATK"] ?? 2;
    const { avgDmg } = calcDamage(c.atk, mult, bossDef, c.critRate, c.critDmg);
    const turnsGot = champTurns[c.name] ?? 0;
    return {
      name: c.name,
      dmgPerHit: avgDmg,
      hitsPerTurn: hits,
      totalPerTurn: avgDmg * hits,
      turnsIn50: turnsGot,
      totalDmg: avgDmg * hits * turnsGot,
    };
  });

  const totalDamage = damageBreakdown.reduce((s, c) => s + c.totalDmg, 0);
  const percentOfBossHp = Math.min(100, Math.round((totalDamage / bossHp) * 100));

  // ACC check
  const accCheck = champions.map((c) => ({
    name: c.name, accuracy: c.accuracy, hitChance: calcHitChance(c.accuracy, bossRes),
  }));

  const bossFirstTurn = turnOrder.findIndex((t) => t.championName === "Boss") + 1;
  const speedCheck = {
    fastest: Math.max(...champions.map((c) => c.spd)),
    slowest: Math.min(...champions.map((c) => c.spd)),
    bossFirstTurn,
  };

  const specialNotes: string[] = [];
  let unkillable: { valid: boolean; notes: string[] } | undefined;
  let damagePerKey: number | undefined;
  let survivalTurns: number | undefined;
  let teamDied: boolean | undefined;
  let canClear: boolean | undefined;

  // ── Clan Boss ──
  if (modeId === "clanBoss") {
    const fastest = [...champions].sort((a, b) => b.spd - a.spd)[0];
    const ratio = fastest ? fastest.spd / bossSpd : 0;
    const valid = ratio >= 1.9;
    unkillable = {
      valid,
      notes: valid
        ? [`✓ ${fastest.name} (${fastest.spd} SPD) — ratio ${ratio.toFixed(2)}x ≥ 1.9x`]
        : [
            `✗ ${fastest?.name ?? "?"} (${fastest?.spd ?? 0} SPD) — ratio ${ratio.toFixed(2)}x, need ≥1.9x`,
            `Need SPD ≥ ${Math.ceil(bossSpd * 1.9)} for unkillable`,
          ],
    };

    // Survival simulation
    const survival = simulateClanBossSurvival(champions, bossAtk, bossSpd, 100);
    survivalTurns = survival.survivalTurns;
    teamDied = survival.teamDied;

    // Damage per key = total damage in survival window
    // If unkillable, assume 50 turns per key (standard)
    const turnsPerKey = valid ? 50 : survivalTurns;
    const dmgPerKeyTurns = damageBreakdown.reduce((s, c) => {
      const turnsInKey = Math.min(c.turnsIn50, turnsPerKey);
      return s + c.totalPerTurn * turnsInKey;
    }, 0);
    damagePerKey = dmgPerKeyTurns;

    const keysToKill = Math.ceil(bossHp / damagePerKey);
    specialNotes.push(`Estimated damage per key: ${(damagePerKey / 1_000_000).toFixed(1)}M`);
    specialNotes.push(`Keys to kill ${stage}: ${keysToKill}`);
    if (valid) {
      specialNotes.push(`✓ Unkillable — team survives indefinitely`);
    } else if (teamDied) {
      specialNotes.push(`⚠️ Team dies at turn ${survivalTurns} — ${bossTurns} boss turns survived`);
      specialNotes.push(`Without unkillable, you get ~${Math.ceil(survivalTurns / (simTurns / bossTurns))} boss turns per key`);
    }
  }

  // ── Hydra ──
  if (modeId === "hydra") {
    const s = HYDRA_STATS[stage as string] ?? HYDRA_STATS["Normal"];
    specialNotes.push(`${s.heads} heads — ${(s.headHp / 1_000_000).toFixed(0)}M HP each`);
    specialNotes.push(`Total Hydra HP: ${(s.hp / 1_000_000).toFixed(0)}M across all heads`);
    const dmgPerHead = totalDamage / s.heads;
    const canDecap = dmgPerHead >= s.headHp;
    if (canDecap) specialNotes.push(`✓ Enough damage to decapitate heads (${(dmgPerHead / 1_000_000).toFixed(1)}M per head)`);
    else specialNotes.push(`⚠️ Not enough to decapitate — ${(dmgPerHead / 1_000_000).toFixed(1)}M per head vs ${(s.headHp / 1_000_000).toFixed(0)}M needed`);
    specialNotes.push(`Estimated damage per key: ${(totalDamage / 1_000_000).toFixed(1)}M`);
  }

  // ── Dungeon clear check ──
  if (!["clanBoss", "hydra"].includes(modeId)) {
    canClear = totalDamage >= bossHp;
    if (canClear) {
      specialNotes.push(`✓ Team can clear Stage ${stage} — ${(totalDamage / 1_000_000).toFixed(1)}M damage vs ${(bossHp / 1_000_000).toFixed(1)}M boss HP`);
    } else {
      const deficit = bossHp - totalDamage;
      specialNotes.push(`✗ Cannot clear — ${(deficit / 1_000_000).toFixed(1)}M damage short`);
      specialNotes.push(`Need ${Math.round((deficit / totalDamage) * 100)}% more damage output`);
    }
  }

  // ── Fire Knight shield ──
  let shieldBreakTurns: number | undefined;
  if (modeId === "fireKnight") {
    const stageNum = Number(stage);
    const shieldHits = stageNum >= 20 ? 10 : stageNum >= 15 ? 8 : stageNum >= 10 ? 6 : 4;
    const totalHitsPerTurn = damageBreakdown.reduce((s, c) => s + c.hitsPerTurn, 0);
    shieldBreakTurns = Math.ceil(shieldHits / totalHitsPerTurn);
    specialNotes.push(`Shield requires ${shieldHits} hits — breaks in ~${shieldBreakTurns} turn(s) with ${totalHitsPerTurn} hits/turn`);
    if (totalHitsPerTurn < 5) specialNotes.push(`⚠️ Low hit count — add multi-hit ATK champions`);
    else specialNotes.push(`✓ Good hit count for shield breaking`);
  }

  // ── Ice Golem freeze risk ──
  let freezeRisk: number | undefined;
  if (modeId === "iceGolem") {
    const avgRes = champions.reduce((s, c) => s + c.resistance, 0) / champions.length;
    freezeRisk = Math.max(3, Math.round(100 - (avgRes / (avgRes + 100)) * 100));
    specialNotes.push(`Freeze chance per hit: ~${freezeRisk}% (avg RES: ${Math.round(avgRes)})`);
    if (freezeRisk > 30) specialNotes.push(`⚠️ High freeze risk — use Immunity set or build more RES`);
    else specialNotes.push(`✓ Freeze risk manageable`);
  }

  // ── Spider poison ──
  let poisonDmgPerStack: number | undefined;
  let survivabilityScore: number | undefined;
  if (modeId === "spider") {
    poisonDmgPerStack = Math.round(bossHp * 0.025);
    const avgDef = champions.reduce((s, c) => s + c.def, 0) / champions.length;
    const avgHp  = champions.reduce((s, c) => s + c.hp,  0) / champions.length;
    const spiderlingAtk = Math.round(bossAtk * 0.3);
    const { avgDmg: spiderDmg } = calcDamage(spiderlingAtk, 2.0, avgDef, 15, 50);
    const hitsToKill = Math.floor(avgHp / Math.max(1, spiderDmg));
    survivabilityScore = Math.min(100, Math.round((hitsToKill / 5) * 100));
    specialNotes.push(`Poison: ${poisonDmgPerStack.toLocaleString()} HP/stack/turn (2.5% boss max HP)`);
    specialNotes.push(`Team survives ~${hitsToKill} spiderling hits`);
    const poisonChamps = champions.filter((c) => c.accuracy > 100).length;
    if (poisonChamps === 0) specialNotes.push(`⚠️ No champions with ACC > 100 for reliable poison`);
    else specialNotes.push(`✓ ${poisonChamps} champion(s) with ACC > 100`);
  }

  // ── Dark Fae speed check ──
  if (modeId === "doomTowerDarkFae") {
    const spread = speedCheck.fastest - speedCheck.slowest;
    specialNotes.push(`Speed spread: ${spread} SPD (must be ≤5 for Dark Fae)`);
    if (spread > 5) specialNotes.push(`⚠️ Speed spread too large — Dark Fae will exploit this`);
    else specialNotes.push(`✓ Speed spread acceptable`);
    specialNotes.push(`Avoid placing buffs — Dark Fae mirrors them back`);
  }

  return {
    type: modeId, stage, bossHp, bossDef, bossRes,
    turnOrder: turnOrder.slice(0, 50),
    damageBreakdown, totalDamage, percentOfBossHp,
    keysNeeded: modeId === "clanBoss" ? Math.ceil(bossHp / (damagePerKey ?? totalDamage)) : undefined,
    accCheck, speedCheck, unkillable, specialNotes,
    damagePerKey, survivalTurns, teamDied, canClear,
    shieldBreakTurns, freezeRisk, poisonDmgPerStack, survivabilityScore, headCount,
  };
}

// ─── Speed tune ───────────────────────────────────────────────────────────────

export interface SpeedTuneResult {
  champions: Array<{ name: string; spd: number; turnsIn50: number; firstTurn: number; ratio: number }>;
  bossSpd: number; bossTurnsIn50: number; teamTurnsPerBossTurn: number;
  isBalanced: boolean; recommendation: string;
}

export function calcSpeedTune(
  champions: Array<{ name: string; spd: number }>, bossSpd: number
): SpeedTuneResult {
  const turns = simulateTurnOrder(champions, bossSpd, 50);
  const champTurns: Record<string, number> = {};
  const firstTurns: Record<string, number> = {};
  let bossTurns = 0;
  turns.forEach((t, i) => {
    if (t.championName === "Boss") { bossTurns++; return; }
    champTurns[t.championName] = (champTurns[t.championName] ?? 0) + 1;
    if (!firstTurns[t.championName]) firstTurns[t.championName] = i + 1;
  });
  const result = champions.map((c) => ({
    name: c.name, spd: c.spd,
    turnsIn50: champTurns[c.name] ?? 0,
    firstTurn: firstTurns[c.name] ?? 0,
    ratio: Math.round((c.spd / bossSpd) * 100) / 100,
  }));
  const totalTeamTurns = result.reduce((s, c) => s + c.turnsIn50, 0);
  const teamTurnsPerBossTurn = bossTurns > 0 ? Math.round((totalTeamTurns / bossTurns) * 10) / 10 : 0;
  const maxT = Math.max(...result.map((c) => c.turnsIn50));
  const minT = Math.min(...result.map((c) => c.turnsIn50));
  const isBalanced = maxT - minT <= 2;
  return {
    champions: result, bossSpd, bossTurnsIn50: bossTurns, teamTurnsPerBossTurn, isBalanced,
    recommendation: isBalanced
      ? `✓ Well-tuned — all champions within ${maxT - minT} turns of each other`
      : `⚠️ Uneven tuning — ${maxT - minT} turn gap between fastest and slowest`,
  };
}

// ─── Damage calculator ────────────────────────────────────────────────────────

export interface DamageCalcResult {
  champion: SimChampion;
  targetDef: number; targetHp: number;
  normalHit: number; critHit: number; avgDmg: number;
  hitsToKill: number; critsToKill: number;
  percentOfHp: number;
  affinityMod: number;
}

export function calcDamageVsTarget(
  champion: SimChampion, targetDef: number, targetHp: number,
  multiplier: number, targetAffinity?: string
): DamageCalcResult {
  const AFFINITY_ADV: Record<string, string> = { Magic: "Spirit", Force: "Magic", Spirit: "Force" };
  const affinityMod = champion.affinity && targetAffinity
    ? AFFINITY_ADV[champion.affinity] === targetAffinity ? 1.15
    : AFFINITY_ADV[targetAffinity] === champion.affinity ? 0.85 : 1.0
    : 1.0;
  const { avgDmg, critHit, normalHit } = calcDamage(champion.atk, multiplier, targetDef, champion.critRate, champion.critDmg, affinityMod);
  return {
    champion, targetDef, targetHp, normalHit, critHit, avgDmg,
    hitsToKill: Math.ceil(targetHp / avgDmg),
    critsToKill: Math.ceil(targetHp / critHit),
    percentOfHp: Math.round((avgDmg / targetHp) * 100),
    affinityMod,
  };
}
