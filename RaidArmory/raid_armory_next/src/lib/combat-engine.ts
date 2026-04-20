/**
 * RaidArmory Combat Engine
 * Turn-by-turn simulation using real RAID mechanics.
 * Champions use actual skills with cooldowns, debuffs are tracked,
 * boss has its own rotation, HP is tracked until death.
 */

// ─── Types ────────────────────────────────────────────────────────────────────

export interface CombatChampion {
  id: number;
  name: string;
  hp: number;
  maxHp: number;
  atk: number;
  def: number;
  spd: number;
  critRate: number;   // 0-100
  critDmg: number;    // 50-300
  resistance: number;
  accuracy: number;
  role: string;
  affinity: string;
  skills: CombatSkill[];
  // State
  currentHp: number;
  tm: number;         // 0-1
  alive: boolean;
  buffs: Buff[];
  debuffs: Debuff[];
  skillCooldowns: number[]; // remaining cooldown per skill index
  hasLifesteal: boolean;
}

export interface CombatSkill {
  name: string;
  description: string;
  cooldown: number;     // turns between uses (0 = A1, no cooldown)
  multiplier: number;   // damage multiplier vs ATK
  hits: number;         // number of hits
  isAoe: boolean;
  debuffType?: string;  // "poison" | "weaken" | "def_down" | "atk_down" | "burn" | "freeze"
  debuffChance?: number; // 0-100
  healPercent?: number; // % of damage healed (lifesteal)
  tmFill?: number;      // % TM fill for allies
  tmReduce?: number;    // % TM reduction for enemies
}

export interface Buff {
  type: string;
  value: number;
  duration: number; // turns remaining
}

export interface Debuff {
  type: string;
  value: number;
  duration: number;
  sourceAcc: number; // accuracy of the champion who placed it
}

export interface BossState {
  name: string;
  hp: number;
  maxHp: number;
  def: number;
  atk: number;
  spd: number;
  resistance: number;
  tm: number;
  alive: boolean;
  debuffs: Debuff[];
  skillRotation: BossSkill[];
  rotationIndex: number;
  // Special mechanics
  shieldHp?: number;      // Fire Knight shield
  shieldHitsRequired?: number;
  shieldHitsReceived?: number;
  shieldActive?: boolean;
  headCount?: number;     // Hydra
  headsAlive?: number;
}

export interface BossSkill {
  name: string;
  multiplier: number;
  hits: number;
  isAoe: boolean;
  debuffType?: string;
  debuffChance?: number;
  special?: string; // "heal" | "revive_shield" | "tm_fill" | "mark"
}

export interface CombatEvent {
  turn: number;
  actor: string;
  action: string;
  damage?: number;
  heal?: number;
  target?: string;
  isCrit?: boolean;
  debuffApplied?: string;
  bossHpAfter?: number;
  bossHpPercent?: number;
  actorHpAfter?: number;
  note?: string;
}

export interface CombatResult {
  events: CombatEvent[];
  totalDamage: number;
  totalTurns: number;
  estimatedTimeSeconds: number; // rough estimate based on turn count
  bossKilled: boolean;
  bossHpRemaining: number;
  bossHpPercent: number;
  championsAlive: number;
  championsDied: string[];
  damageByChampion: Record<string, number>;
  turnsPerChampion: Record<string, number>;
  debuffsApplied: Record<string, number>;
  survivalTurns: number;
  keysEstimate?: number;
  summary: string[];
}

// ─── Skill multiplier tables ──────────────────────────────────────────────────
// Community-verified approximate multipliers per role/skill tier
// A1 = basic attack, A2 = secondary, A3 = ultimate

const SKILL_TEMPLATES: Record<string, CombatSkill[]> = {
  ATK: [
    { name: "A1 Basic", description: "Basic attack", cooldown: 0, multiplier: 3.5, hits: 1, isAoe: false },
    { name: "A2 Strike", description: "Strong attack", cooldown: 3, multiplier: 5.5, hits: 2, isAoe: false,
      debuffType: "weaken", debuffChance: 50 },
    { name: "A3 Ultimate", description: "Ultimate attack", cooldown: 5, multiplier: 7.5, hits: 3, isAoe: true,
      debuffType: "def_down", debuffChance: 75 },
  ],
  DEF: [
    { name: "A1 Basic", description: "Basic attack", cooldown: 0, multiplier: 2.5, hits: 1, isAoe: false },
    { name: "A2 Taunt", description: "Provoke + shield", cooldown: 3, multiplier: 3.5, hits: 1, isAoe: false },
    { name: "A3 Ultimate", description: "AoE + DEF buff", cooldown: 5, multiplier: 5.0, hits: 2, isAoe: true },
  ],
  HP: [
    { name: "A1 Basic", description: "Basic attack", cooldown: 0, multiplier: 2.0, hits: 1, isAoe: false },
    { name: "A2 Drain", description: "HP-scaling attack", cooldown: 3, multiplier: 3.0, hits: 1, isAoe: false,
      debuffType: "poison", debuffChance: 75 },
    { name: "A3 Ultimate", description: "AoE + heal", cooldown: 5, multiplier: 4.0, hits: 2, isAoe: true,
      healPercent: 15 },
  ],
  Support: [
    { name: "A1 Basic", description: "Basic attack", cooldown: 0, multiplier: 1.5, hits: 1, isAoe: false,
      debuffType: "poison", debuffChance: 50 },
    { name: "A2 Buff", description: "Team buff + attack", cooldown: 3, multiplier: 2.0, hits: 1, isAoe: false,
      tmFill: 15 },
    { name: "A3 Ultimate", description: "AoE debuff", cooldown: 5, multiplier: 2.5, hits: 1, isAoe: true,
      debuffType: "atk_down", debuffChance: 80, tmReduce: 20 },
  ],
};

// Parse skill descriptions to extract better multipliers when available
function parseSkillMultiplier(description: string, role: string): number {
  // Look for percentage patterns like "300% ATK" or "5x ATK"
  const pctMatch = description.match(/(\d+)%\s*(?:of\s*)?(?:this\s*champion'?s?\s*)?(?:base\s*)?ATK/i);
  if (pctMatch) return Number(pctMatch[1]) / 100;
  const xMatch = description.match(/(\d+(?:\.\d+)?)\s*x\s*ATK/i);
  if (xMatch) return Number(xMatch[1]);
  // Default by role
  return { ATK: 3.5, DEF: 2.5, HP: 2.0, Support: 1.5 }[role] ?? 2.5;
}

function buildSkillsFromData(
  skillData: Array<{ name: string; description: string }>,
  role: string,
  hasLifestealSet: boolean
): CombatSkill[] {
  if (!skillData || skillData.length === 0) {
    return SKILL_TEMPLATES[role] ?? SKILL_TEMPLATES.ATK;
  }

  return skillData.slice(0, 3).map((s, i) => {
    const template = (SKILL_TEMPLATES[role] ?? SKILL_TEMPLATES.ATK)[i] ?? SKILL_TEMPLATES.ATK[0];
    const mult = parseSkillMultiplier(s.description, role);
    const desc = s.description.toLowerCase();

    // Detect hits
    const hitsMatch = desc.match(/attacks?\s+(?:1\s+enemy\s+)?(\d+)\s+times?/i);
    const hits = hitsMatch ? Number(hitsMatch[1]) : (i === 2 ? 2 : 1);

    // Detect AoE
    const isAoe = /all enemies|all foes/i.test(desc);

    // Detect debuffs
    let debuffType: string | undefined;
    let debuffChance = 75;
    if (/\[poison\]/i.test(desc)) { debuffType = "poison"; }
    else if (/\[weaken\]/i.test(desc)) { debuffType = "weaken"; }
    else if (/decrease.*def|60%.*def/i.test(desc)) { debuffType = "def_down"; }
    else if (/decrease.*atk|50%.*atk/i.test(desc)) { debuffType = "atk_down"; }
    else if (/\[burn\]/i.test(desc)) { debuffType = "burn"; }
    else if (/\[freeze\]/i.test(desc)) { debuffType = "freeze"; }

    // Detect chance
    const chanceMatch = desc.match(/(\d+)%\s*chance/i);
    if (chanceMatch) debuffChance = Number(chanceMatch[1]);

    // Detect TM manipulation
    const tmFillMatch = desc.match(/fills?\s+(?:the\s+)?turn\s+meters?\s+(?:of\s+all\s+allies\s+)?by\s+(\d+)%/i);
    const tmReduceMatch = desc.match(/decreases?\s+(?:the\s+)?turn\s+meters?\s+(?:of\s+all\s+enemies\s+)?by\s+(\d+)%/i);

    return {
      name: s.name,
      description: s.description,
      cooldown: i === 0 ? 0 : i === 1 ? 3 : 5,
      multiplier: mult > 0 ? mult : template.multiplier,
      hits,
      isAoe,
      debuffType,
      debuffChance,
      healPercent: hasLifestealSet ? 30 : undefined,
      tmFill: tmFillMatch ? Number(tmFillMatch[1]) : undefined,
      tmReduce: tmReduceMatch ? Number(tmReduceMatch[1]) : undefined,
    };
  });
}

// ─── Boss definitions ─────────────────────────────────────────────────────────

export const BOSS_ROTATIONS: Record<string, BossSkill[]> = {
  clanBoss: [
    { name: "Crushing Blow", multiplier: 4.0, hits: 1, isAoe: true },
    { name: "Crushing Blow", multiplier: 4.0, hits: 1, isAoe: true },
    { name: "Stun Strike", multiplier: 5.0, hits: 1, isAoe: false, debuffType: "stun", debuffChance: 100 },
    { name: "Crushing Blow", multiplier: 4.0, hits: 1, isAoe: true },
    { name: "Crushing Blow", multiplier: 4.0, hits: 1, isAoe: true },
    { name: "Devastating Blow", multiplier: 7.0, hits: 1, isAoe: true, special: "heal" },
  ],
  hydra: [
    { name: "Bite", multiplier: 3.5, hits: 1, isAoe: false },
    { name: "Poison Breath", multiplier: 2.5, hits: 1, isAoe: true, debuffType: "poison", debuffChance: 100 },
    { name: "Devour", multiplier: 5.0, hits: 1, isAoe: false, special: "mark" },
    { name: "Bite", multiplier: 3.5, hits: 1, isAoe: false },
    { name: "Regenerate", multiplier: 0, hits: 0, isAoe: false, special: "heal" },
    { name: "Tail Sweep", multiplier: 4.5, hits: 1, isAoe: true },
  ],
  dragon: [
    { name: "Claw Strike", multiplier: 3.5, hits: 1, isAoe: false },
    { name: "Flame Breath", multiplier: 3.0, hits: 1, isAoe: true, debuffType: "burn", debuffChance: 100 },
    { name: "Claw Strike", multiplier: 3.5, hits: 1, isAoe: false },
    { name: "Tail Whip", multiplier: 4.0, hits: 1, isAoe: true },
    { name: "Inferno", multiplier: 5.5, hits: 1, isAoe: true, debuffType: "burn", debuffChance: 100 },
  ],
  spider: [
    { name: "Venom Spray", multiplier: 2.5, hits: 1, isAoe: true, debuffType: "poison", debuffChance: 100 },
    { name: "Enfeeble", multiplier: 2.0, hits: 1, isAoe: true, special: "tm_reduce" },
    { name: "Venom Spray", multiplier: 2.5, hits: 1, isAoe: true, debuffType: "poison", debuffChance: 100 },
    { name: "Consume", multiplier: 4.0, hits: 1, isAoe: false, special: "heal" },
  ],
  fireKnight: [
    { name: "Flame Slash", multiplier: 3.0, hits: 1, isAoe: false },
    { name: "Flame Slash", multiplier: 3.0, hits: 1, isAoe: false },
    { name: "Inferno Wave", multiplier: 4.0, hits: 1, isAoe: true, debuffType: "burn", debuffChance: 100 },
    { name: "Flame Slash", multiplier: 3.0, hits: 1, isAoe: false },
    { name: "Blazing Fury", multiplier: 6.0, hits: 1, isAoe: true },
  ],
  iceGolem: [
    { name: "Frost Strike", multiplier: 3.0, hits: 1, isAoe: false, debuffType: "freeze", debuffChance: 30 },
    { name: "Blizzard", multiplier: 2.5, hits: 1, isAoe: true, debuffType: "freeze", debuffChance: 50 },
    { name: "Frost Strike", multiplier: 3.0, hits: 1, isAoe: false },
    { name: "Shatter", multiplier: 5.0, hits: 3, isAoe: false },
  ],
  minotaur: [
    { name: "Gore", multiplier: 3.5, hits: 1, isAoe: false },
    { name: "Trample", multiplier: 3.0, hits: 1, isAoe: true },
    { name: "Gore", multiplier: 3.5, hits: 1, isAoe: false },
    { name: "Rampage", multiplier: 5.0, hits: 2, isAoe: true },
  ],
  sandDevil: [
    { name: "Sand Slash", multiplier: 3.0, hits: 1, isAoe: false },
    { name: "Sandstorm", multiplier: 2.5, hits: 1, isAoe: true, debuffType: "poison", debuffChance: 100 },
    { name: "Sand Slash", multiplier: 3.0, hits: 1, isAoe: false },
    { name: "Burial", multiplier: 5.5, hits: 1, isAoe: false },
  ],
  ironTwins: [
    { name: "Twin Strike", multiplier: 3.0, hits: 2, isAoe: false },
    { name: "Synchronized Assault", multiplier: 4.0, hits: 1, isAoe: true },
    { name: "Twin Strike", multiplier: 3.0, hits: 2, isAoe: false },
    { name: "Iron Crush", multiplier: 6.0, hits: 1, isAoe: true },
  ],
  doomTowerMagma: [
    { name: "Magma Breath", multiplier: 3.5, hits: 1, isAoe: true, debuffType: "burn", debuffChance: 100 },
    { name: "Lava Strike", multiplier: 4.0, hits: 1, isAoe: false },
    { name: "Eruption", multiplier: 5.5, hits: 1, isAoe: true, debuffType: "burn", debuffChance: 100 },
  ],
  doomTowerNether: [
    { name: "Fear Touch", multiplier: 2.5, hits: 1, isAoe: false, debuffType: "fear", debuffChance: 75 },
    { name: "Cocoon", multiplier: 3.0, hits: 1, isAoe: false, special: "mark" },
    { name: "Venom Spit", multiplier: 2.0, hits: 1, isAoe: true, debuffType: "poison", debuffChance: 100 },
    { name: "Devour", multiplier: 5.0, hits: 1, isAoe: false },
  ],
  doomTowerFrost: [
    { name: "Frost Bite", multiplier: 3.0, hits: 1, isAoe: false, debuffType: "freeze", debuffChance: 50 },
    { name: "Blizzard", multiplier: 2.5, hits: 1, isAoe: true, debuffType: "freeze", debuffChance: 75 },
    { name: "Cold Snap", multiplier: 5.0, hits: 1, isAoe: true },
  ],
  doomTowerDarkFae: [
    { name: "Mirror Strike", multiplier: 3.0, hits: 1, isAoe: false },
    { name: "Buff Strip", multiplier: 2.0, hits: 1, isAoe: true },
    { name: "Dark Mirror", multiplier: 4.5, hits: 1, isAoe: true },
    { name: "Nightmare", multiplier: 6.0, hits: 1, isAoe: true, debuffType: "fear", debuffChance: 100 },
  ],
  doomTowerGriffin: [
    { name: "Talon Strike", multiplier: 3.5, hits: 2, isAoe: false },
    { name: "Wind Gust", multiplier: 3.0, hits: 1, isAoe: true },
    { name: "Divine Wrath", multiplier: 5.5, hits: 1, isAoe: true },
  ],
};

// ─── Core combat math ─────────────────────────────────────────────────────────

function rollCrit(critRate: number): boolean {
  return Math.random() * 100 < critRate;
}

function rollDebuff(chance: number, accuracy: number, resistance: number): boolean {
  const hitChance = Math.min(97, Math.max(3, (accuracy / (accuracy + resistance)) * 100));
  return Math.random() * 100 < Math.min(chance, hitChance);
}

function calcHit(
  atk: number, multiplier: number, targetDef: number,
  isCrit: boolean, critDmg: number, affinityMod = 1.0,
  weakenDebuff = false, defDownDebuff = false
): number {
  const effectiveDef = targetDef * (weakenDebuff ? 0.75 : 1) * (defDownDebuff ? 0.4 : 1);
  const defReduction = 1 - effectiveDef / (effectiveDef + 2500);
  const base = atk * multiplier * defReduction * affinityMod;
  return Math.round(base * (isCrit ? critDmg / 100 : 1));
}

function getAffinityMod(attackerAffinity: string, defenderAffinity: string): number {
  const adv: Record<string, string> = { Magic: "Spirit", Force: "Magic", Spirit: "Force" };
  if (adv[attackerAffinity] === defenderAffinity) return 1.15;
  if (adv[defenderAffinity] === attackerAffinity) return 0.85;
  return 1.0;
}

function tickDebuffs(entity: { debuffs: Debuff[] }): void {
  entity.debuffs = entity.debuffs
    .map((d) => ({ ...d, duration: d.duration - 1 }))
    .filter((d) => d.duration > 0);
}

function applyPoisonDamage(boss: BossState, events: CombatEvent[], turn: number): void {
  const poisons = boss.debuffs.filter((d) => d.type === "poison");
  if (poisons.length === 0) return;
  const poisonDmg = Math.round(boss.maxHp * 0.025 * poisons.length);
  boss.hp = Math.max(0, boss.hp - poisonDmg);
  events.push({
    turn, actor: "Poison", action: `${poisons.length} poison stack(s) tick`,
    damage: poisonDmg, target: boss.name,
    bossHpAfter: boss.hp,
    bossHpPercent: Math.round((boss.hp / boss.maxHp) * 100),
  });
}

function applyBurnDamage(boss: BossState, events: CombatEvent[], turn: number): void {
  const burns = boss.debuffs.filter((d) => d.type === "burn");
  if (burns.length === 0) return;
  const burnDmg = Math.round(boss.maxHp * 0.03 * burns.length);
  boss.hp = Math.max(0, boss.hp - burnDmg);
  events.push({
    turn, actor: "Burn", action: `${burns.length} burn stack(s) tick`,
    damage: burnDmg, target: boss.name,
    bossHpAfter: boss.hp,
    bossHpPercent: Math.round((boss.hp / boss.maxHp) * 100),
  });
}

// ─── Champion turn ────────────────────────────────────────────────────────────

function championTurn(
  champ: CombatChampion,
  boss: BossState,
  allChampions: CombatChampion[],
  events: CombatEvent[],
  turn: number,
  damageByChampion: Record<string, number>
): void {
  if (!champ.alive) return;

  // Pick best available skill (A3 → A2 → A1)
  let skillIdx = 0;
  for (let i = champ.skills.length - 1; i >= 0; i--) {
    if (champ.skillCooldowns[i] === 0) { skillIdx = i; break; }
  }
  const skill = champ.skills[skillIdx];

  // Check if boss has active shield (Fire Knight)
  const shieldActive = boss.shieldActive ?? false;

  // Check boss debuffs for damage modifiers
  const weakened = boss.debuffs.some((d) => d.type === "weaken");
  const defDown  = boss.debuffs.some((d) => d.type === "def_down");
  const affMod   = getAffinityMod(champ.affinity, boss.name === "Clan Boss" ? "Force" : "Magic");

  let totalDmg = 0;

  for (let h = 0; h < skill.hits; h++) {
    if (!boss.alive) break;

    const isCrit = rollCrit(champ.critRate);
    let dmg = calcHit(champ.atk, skill.multiplier, boss.def, isCrit, champ.critDmg, affMod, weakened, defDown);

    // Shield absorbs damage (Fire Knight)
    if (shieldActive && boss.shieldHp !== undefined) {
      boss.shieldHitsReceived = (boss.shieldHitsReceived ?? 0) + 1;
      if (boss.shieldHitsReceived >= (boss.shieldHitsRequired ?? 10)) {
        boss.shieldActive = false;
        boss.shieldHitsReceived = 0;
        events.push({ turn, actor: champ.name, action: "🛡️ Shield broken!", target: boss.name });
      } else {
        // Shield absorbs most damage
        dmg = Math.round(dmg * 0.1);
        events.push({
          turn, actor: champ.name, action: `Hit shield (${boss.shieldHitsReceived}/${boss.shieldHitsRequired})`,
          damage: dmg, target: boss.name, isCrit,
        });
        totalDmg += dmg;
        continue;
      }
    }

    boss.hp = Math.max(0, boss.hp - dmg);
    totalDmg += dmg;

    events.push({
      turn, actor: champ.name,
      action: `${skill.name}${skill.hits > 1 ? ` (hit ${h + 1}/${skill.hits})` : ""}`,
      damage: dmg, target: boss.name, isCrit,
      bossHpAfter: boss.hp,
      bossHpPercent: Math.round((boss.hp / boss.maxHp) * 100),
    });

    if (boss.hp <= 0) { boss.alive = false; break; }
  }

  // Lifesteal
  if (champ.hasLifesteal && totalDmg > 0) {
    const heal = Math.round(totalDmg * 0.3);
    champ.currentHp = Math.min(champ.maxHp, champ.currentHp + heal);
    events.push({ turn, actor: champ.name, action: "Lifesteal heal", heal, actorHpAfter: champ.currentHp });
  }

  // Skill heal
  if (skill.healPercent && totalDmg > 0) {
    const heal = Math.round(totalDmg * skill.healPercent / 100);
    allChampions.filter((c) => c.alive).forEach((c) => {
      c.currentHp = Math.min(c.maxHp, c.currentHp + Math.round(heal / allChampions.length));
    });
  }

  // Apply debuff to boss
  if (skill.debuffType && boss.alive) {
    if (rollDebuff(skill.debuffChance ?? 75, champ.accuracy, boss.resistance)) {
      boss.debuffs.push({ type: skill.debuffType, value: 0, duration: 2, sourceAcc: champ.accuracy });
      events.push({
        turn, actor: champ.name, action: `Applied [${skill.debuffType}]`,
        target: boss.name, debuffApplied: skill.debuffType,
      });
    }
  }

  // TM fill for allies
  if (skill.tmFill) {
    allChampions.filter((c) => c.alive && c.id !== champ.id).forEach((c) => {
      c.tm = Math.min(1, c.tm + skill.tmFill! / 100);
    });
  }

  // TM reduce for boss
  if (skill.tmReduce) {
    boss.tm = Math.max(0, boss.tm - skill.tmReduce / 100);
  }

  // Set cooldown
  if (skill.cooldown > 0) champ.skillCooldowns[skillIdx] = skill.cooldown;

  // Tick down other cooldowns
  champ.skillCooldowns = champ.skillCooldowns.map((cd, i) => (i === skillIdx ? cd : Math.max(0, cd - 1)));

  damageByChampion[champ.name] = (damageByChampion[champ.name] ?? 0) + totalDmg;
}

// ─── Boss turn ────────────────────────────────────────────────────────────────

function bossTurn(
  boss: BossState,
  champions: CombatChampion[],
  events: CombatEvent[],
  turn: number
): void {
  const skill = boss.skillRotation[boss.rotationIndex % boss.skillRotation.length];
  boss.rotationIndex++;

  // Heal special
  if (skill.special === "heal") {
    const healAmt = Math.round(boss.maxHp * 0.1);
    boss.hp = Math.min(boss.maxHp, boss.hp + healAmt);
    events.push({ turn, actor: boss.name, action: `${skill.name} — healed ${(healAmt / 1_000_000).toFixed(1)}M HP` });
    return;
  }

  // Revive shield (Fire Knight)
  if (skill.special === "revive_shield") {
    boss.shieldActive = true;
    boss.shieldHitsReceived = 0;
    events.push({ turn, actor: boss.name, action: "🛡️ Shield activated!" });
    return;
  }

  const alive = champions.filter((c) => c.alive);
  if (alive.length === 0) return;

  const targets = skill.isAoe ? alive : [alive[Math.floor(Math.random() * alive.length)]];

  for (const target of targets) {
    const isCrit = rollCrit(15); // boss has ~15% crit rate
    const dmg = calcHit(boss.atk, skill.multiplier, target.def, isCrit, 150);
    target.currentHp = Math.max(0, target.currentHp - dmg);

    events.push({
      turn, actor: boss.name, action: skill.name,
      damage: dmg, target: target.name, isCrit,
      actorHpAfter: target.currentHp,
    });

    if (target.currentHp <= 0) {
      target.alive = false;
      events.push({ turn, actor: boss.name, action: `💀 ${target.name} has fallen!`, target: target.name });
    }

    // Apply boss debuff
    if (skill.debuffType) {
      target.debuffs.push({ type: skill.debuffType, value: 0, duration: 2, sourceAcc: 999 });
    }
  }
}

// ─── Main engine ──────────────────────────────────────────────────────────────

export interface EngineInput {
  modeId: string;
  stage: string | number;
  champions: Array<{
    id: number;
    name: string;
    hp: number; atk: number; def: number; spd: number;
    critRate: number; critDmg: number; resistance: number; accuracy: number;
    role: string; affinity: string;
    skills: Array<{ name: string; description: string }>;
    artifacts: Array<{ setName?: string | null }>;
  }>;
  bossHp: number;
  bossDef: number;
  bossAtk: number;
  bossSpd: number;
  bossRes: number;
  maxTurns?: number;
  leaderId?: number; // champion ID of the leader (slot 1) — their aura applies
}

export function runCombatEngine(input: EngineInput): CombatResult {
  const { modeId, stage, maxTurns = 200, leaderId } = input;

  // Build champion states
  const champions: CombatChampion[] = input.champions.map((c) => {
    const hasLifesteal = c.artifacts.some((a) => a.setName === "Lifesteal");
    const skills = buildSkillsFromData(c.skills, c.role, hasLifesteal);
    return {
      ...c,
      maxHp: c.hp,
      currentHp: c.hp,
      tm: 0,
      alive: true,
      buffs: [],
      debuffs: [],
      skillCooldowns: skills.map(() => 0),
      hasLifesteal,
      skills,
    };
  });

  // Apply leader aura — leader is either the specified leaderId or the first champion
  const leader = leaderId
    ? champions.find((c) => c.id === leaderId) ?? champions[0]
    : champions[0];
  if (leader) {
    applyAura(champions, leader, modeId);
  }

  // Build boss state
  const rotation = BOSS_ROTATIONS[modeId] ?? BOSS_ROTATIONS.dragon;
  const boss: BossState = {
    name: modeId === "clanBoss" ? "Clan Boss" : modeId === "hydra" ? "Hydra" : "Boss",
    hp: input.bossHp,
    maxHp: input.bossHp,
    def: input.bossDef,
    atk: input.bossAtk,
    spd: input.bossSpd,
    resistance: input.bossRes,
    tm: 0,
    alive: true,
    debuffs: [],
    skillRotation: rotation,
    rotationIndex: 0,
    // Fire Knight shield
    shieldActive: modeId === "fireKnight",
    shieldHitsRequired: Number(stage) >= 20 ? 10 : Number(stage) >= 15 ? 8 : Number(stage) >= 10 ? 6 : 4,
    shieldHitsReceived: 0,
    headCount: modeId === "hydra" ? 6 : undefined,
    headsAlive: modeId === "hydra" ? 6 : undefined,
  };

  const events: CombatEvent[] = [];
  const damageByChampion: Record<string, number> = {};
  const turnsPerChampion: Record<string, number> = {};
  const debuffsApplied: Record<string, number> = {};
  const championsDied: string[] = [];

  let globalTurn = 0;

  // Main loop — runs until boss dies OR all champions die (no artificial turn limit for dungeons)
  // For clan boss/hydra we cap at maxTurns since the fight is intentionally endless
  const isClanContent = modeId === "clanBoss" || modeId === "hydra";
  const hardCap = isClanContent ? maxTurns : 500; // dungeons: run until conclusion

  while (boss.alive && globalTurn < hardCap) {
    const aliveChamps = champions.filter((c) => c.alive);
    if (aliveChamps.length === 0) break;

    // Find who fills TM first
    const allEntities = [
      ...aliveChamps.map((c) => ({ entity: c as any, isBoss: false, spd: c.spd, tm: c.tm })),
      { entity: boss as any, isBoss: true, spd: boss.spd, tm: boss.tm },
    ];

    const minFill = Math.min(...allEntities.map((e) => (1 - e.tm) / (e.spd / 100)));
    allEntities.forEach((e) => { e.tm += (e.spd / 100) * minFill; });

    // Sync TM back
    aliveChamps.forEach((c) => {
      const e = allEntities.find((x) => !x.isBoss && x.entity.id === c.id);
      if (e) c.tm = e.tm;
    });
    boss.tm = allEntities.find((e) => e.isBoss)!.tm;

    // Collect all who act this tick
    const acting = allEntities
      .filter((e) => e.tm >= 0.9999)
      .sort((a, b) => b.tm - a.tm || b.spd - a.spd);

    for (const actor of acting) {
      globalTurn++;
      if (globalTurn > maxTurns) break;

      if (actor.isBoss) {
        boss.tm = 0;
        // Tick DoTs before boss acts
        applyPoisonDamage(boss, events, globalTurn);
        applyBurnDamage(boss, events, globalTurn);
        if (!boss.alive) break;
        bossTurn(boss, champions, events, globalTurn);
        tickDebuffs(boss);
        // Check if all champions died
        const stillAlive = champions.filter((c) => c.alive);
        if (stillAlive.length === 0) break;
      } else {
        const champ = actor.entity as CombatChampion;
        if (!champ.alive) continue;
        champ.tm = 0;
        turnsPerChampion[champ.name] = (turnsPerChampion[champ.name] ?? 0) + 1;
        championTurn(champ, boss, champions, events, globalTurn, damageByChampion);
        tickDebuffs(champ);
        if (!boss.alive) break;
      }
    }

    if (!boss.alive) break;
    if (champions.every((c) => !c.alive)) break;
  }

  // Track deaths
  champions.forEach((c) => { if (!c.alive) championsDied.push(c.name); });

  // Count debuffs applied
  events.forEach((e) => {
    if (e.debuffApplied) debuffsApplied[e.debuffApplied] = (debuffsApplied[e.debuffApplied] ?? 0) + 1;
  });

  const totalDamage = Object.values(damageByChampion).reduce((s, v) => s + v, 0);
  const bossHpRemaining = Math.max(0, boss.hp);
  const bossHpPercent = Math.round((bossHpRemaining / boss.maxHp) * 100);
  const championsAlive = champions.filter((c) => c.alive).length;

  // Estimate fight time: ~3 seconds per champion turn in real game
  const totalChampTurns = Object.values(turnsPerChampion).reduce((s, v) => s + v, 0);
  const estimatedTimeSeconds = Math.round(totalChampTurns * 3);

  // Build summary
  const summary: string[] = [];
  if (boss.alive) {
    summary.push(`Boss survived with ${bossHpPercent}% HP (${(bossHpRemaining / 1_000_000).toFixed(1)}M remaining)`);
    summary.push(`Total damage dealt: ${(totalDamage / 1_000_000).toFixed(1)}M`);
    if (modeId === "clanBoss" || modeId === "hydra") {
      const keysToKill = Math.ceil(boss.maxHp / totalDamage);
      summary.push(`Estimated keys to kill: ${keysToKill}`);
    }
  } else {
    summary.push(`✓ Boss defeated in ${globalTurn} turns!`);
    summary.push(`Total damage: ${(totalDamage / 1_000_000).toFixed(1)}M`);
  }
  if (championsDied.length > 0) summary.push(`Champions lost: ${championsDied.join(", ")}`);
  else summary.push(`✓ All champions survived`);

  const topDmg = Object.entries(damageByChampion).sort((a, b) => b[1] - a[1])[0];
  if (topDmg) summary.push(`Top damage: ${topDmg[0]} — ${(topDmg[1] / 1_000_000).toFixed(1)}M`);

  return {
    events,
    totalDamage,
    totalTurns: globalTurn,
    estimatedTimeSeconds,
    bossKilled: !boss.alive,
    bossHpRemaining,
    bossHpPercent,
    championsAlive,
    championsDied,
    damageByChampion,
    turnsPerChampion,
    debuffsApplied,
    survivalTurns: globalTurn,
    keysEstimate: boss.alive ? Math.ceil(boss.maxHp / totalDamage) : 1,
    summary,
  };
}

// ─── Aura system ──────────────────────────────────────────────────────────────

export interface Aura {
  stat: "atk" | "def" | "hp" | "spd" | "critRate" | "critDmg" | "res" | "acc";
  value: number;       // flat or percent
  isPercent: boolean;
  affinity?: string;   // "Magic" | "Force" | "Spirit" | "Void" | null = all
  location?: string;   // "dungeons" | "arena" | "all" | "clanBoss"
}

// Parse aura from skill description (the last skill is usually the aura)
export function parseAura(description: string): Aura | null {
  if (!description) return null;
  const desc = description.toLowerCase();
  if (!desc.includes("aura") && !desc.includes("increases") && !desc.includes("ally")) return null;

  // Stat detection
  const statMap: Array<[RegExp, Aura["stat"]]> = [
    [/attack|atk/i, "atk"],
    [/defence|defense|def/i, "def"],
    [/hp|health/i, "hp"],
    [/speed|spd/i, "spd"],
    [/critical rate|c\.rate|crit rate/i, "critRate"],
    [/critical damage|c\.dmg|crit dmg/i, "critDmg"],
    [/resistance|res/i, "res"],
    [/accuracy|acc/i, "acc"],
  ];

  let stat: Aura["stat"] | null = null;
  for (const [re, s] of statMap) {
    if (re.test(desc)) { stat = s; break; }
  }
  if (!stat) return null;

  // Value
  const valMatch = desc.match(/(\d+)%/);
  if (!valMatch) return null;
  const value = Number(valMatch[1]);

  // Affinity
  let affinity: string | undefined;
  if (/magic/i.test(desc)) affinity = "Magic";
  else if (/force/i.test(desc)) affinity = "Force";
  else if (/spirit/i.test(desc)) affinity = "Spirit";
  else if (/void/i.test(desc)) affinity = "Void";

  // Location
  let location: string | undefined;
  if (/dungeon/i.test(desc)) location = "dungeons";
  else if (/arena/i.test(desc)) location = "arena";
  else if (/clan boss/i.test(desc)) location = "clanBoss";

  return { stat, value, isPercent: true, affinity, location };
}

export function applyAura(
  champions: CombatChampion[],
  leader: CombatChampion,
  modeId: string
): void {
  // Find the aura skill (last skill, or skill with "aura" in description)
  const auraSkill = leader.skills.find((s) =>
    s.description?.toLowerCase().includes("aura") ||
    s.description?.toLowerCase().includes("increases all allies")
  ) ?? leader.skills[leader.skills.length - 1];

  if (!auraSkill?.description) return;
  const aura = parseAura(auraSkill.description);
  if (!aura) return;

  // Check location match
  const locationMatch =
    !aura.location ||
    aura.location === "all" ||
    (aura.location === "dungeons" && !["clanBoss", "hydra"].includes(modeId)) ||
    (aura.location === "clanBoss" && modeId === "clanBoss") ||
    (aura.location === "arena" && modeId === "arena");

  if (!locationMatch) return;

  for (const champ of champions) {
    if (champ.id === leader.id) continue;
    // Check affinity match
    if (aura.affinity && champ.affinity !== aura.affinity) continue;

    const boost = aura.value / 100;
    switch (aura.stat) {
      case "atk":      champ.atk      = Math.round(champ.atk      * (1 + boost)); break;
      case "def":      champ.def      = Math.round(champ.def      * (1 + boost)); break;
      case "hp":       champ.hp       = Math.round(champ.hp       * (1 + boost));
                       champ.maxHp    = champ.hp;
                       champ.currentHp = champ.hp; break;
      case "spd":      champ.spd      = Math.round(champ.spd      * (1 + boost)); break;
      case "critRate": champ.critRate = Math.min(100, champ.critRate + aura.value); break;
      case "critDmg":  champ.critDmg  = champ.critDmg + aura.value; break;
      case "res":      champ.resistance = champ.resistance + aura.value; break;
      case "acc":      champ.accuracy   = champ.accuracy + aura.value; break;
    }
  }
}

// ─── Wildcard team optimizer ──────────────────────────────────────────────────

export interface TeamScore {
  champions: EngineInput["champions"];
  score: number;
  reasoning: string[];
}

export function findBestTeam(
  allChampions: EngineInput["champions"],
  modeId: string,
  teamSize: number
): TeamScore {
  // Score each champion for the content type
  function scoreChampion(c: EngineInput["champions"][0], mode: string): number {
    let score = 0;
    const role = c.role.toLowerCase();
    const desc = c.skills.map((s) => s.description.toLowerCase()).join(" ");

    // Base stat score
    score += c.atk / 100;
    score += c.def / 200;
    score += c.hp / 1000;
    score += c.spd / 5;
    score += c.critRate * 0.5;
    score += c.critDmg * 0.2;

    // Content-specific bonuses
    if (mode === "clanBoss" || mode === "hydra") {
      if (/poison/i.test(desc)) score += 30;
      if (/weaken/i.test(desc)) score += 25;
      if (/decrease.*def|60%.*def/i.test(desc)) score += 30;
      if (/unkillable|block damage/i.test(desc)) score += 50;
      if (/increase.*atk|50%.*atk/i.test(desc)) score += 20;
      if (c.accuracy > 150) score += 20;
      if (role === "support") score += 15;
    }
    if (mode === "spider") {
      if (/poison/i.test(desc)) score += 40;
      if (/turn meter.*decrease|decrease.*turn meter/i.test(desc)) score += 35;
      if (c.accuracy > 150) score += 25;
    }
    if (mode === "fireKnight") {
      // Multi-hit champions are king
      const hitsMatch = desc.match(/attacks?\s+\d+\s+times?/g);
      if (hitsMatch) score += hitsMatch.length * 20;
      if (role === "atk") score += 20;
    }
    if (mode === "dragon") {
      if (/poison/i.test(desc)) score += 25;
      if (/weaken/i.test(desc)) score += 20;
      if (role === "atk") score += 15;
    }
    if (mode === "iceGolem") {
      if (c.resistance > 100) score += 20;
      if (/freeze/i.test(desc)) score -= 10; // don't want to freeze own team
      if (role === "hp" || role === "def") score += 15;
    }

    // Gear quality bonus
    const gearPieces = c.artifacts.filter((a) => a.setName).length;
    score += gearPieces * 5;
    if (c.artifacts.some((a) => a.setName === "Lifesteal")) score += 20;
    if (c.artifacts.some((a) => a.setName === "Speed")) score += 15;

    return score;
  }

  // Score all champions
  const scored = allChampions.map((c) => ({
    champion: c,
    score: scoreChampion(c, modeId),
  })).sort((a, b) => b.score - a.score);

  // Pick top N, ensuring role diversity
  const selected: typeof allChampions = [];
  const roles = { ATK: 0, DEF: 0, HP: 0, Support: 0 };
  const reasoning: string[] = [];

  // Always include the highest scorer
  if (scored.length > 0) {
    selected.push(scored[0].champion);
    roles[scored[0].champion.role as keyof typeof roles] = (roles[scored[0].champion.role as keyof typeof roles] ?? 0) + 1;
    reasoning.push(`${scored[0].champion.name} — highest overall score (${Math.round(scored[0].score)})`);
  }

  // Fill remaining slots with diversity
  for (const { champion, score } of scored.slice(1)) {
    if (selected.length >= teamSize) break;
    const roleCount = roles[champion.role as keyof typeof roles] ?? 0;
    // Allow max 2 of same role (except ATK which can have 3)
    const maxForRole = champion.role === "ATK" ? 3 : 2;
    if (roleCount < maxForRole) {
      selected.push(champion);
      roles[champion.role as keyof typeof roles] = roleCount + 1;
      reasoning.push(`${champion.name} (${champion.role}) — score ${Math.round(score)}`);
    }
  }

  // If still not full, just take next best
  for (const { champion, score } of scored) {
    if (selected.length >= teamSize) break;
    if (!selected.find((c) => c.id === champion.id)) {
      selected.push(champion);
      reasoning.push(`${champion.name} — filler (score ${Math.round(score)})`);
    }
  }

  return {
    champions: selected,
    score: selected.reduce((s, c) => s + scoreChampion(c, modeId), 0),
    reasoning,
  };
}
