import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { runCombatEngine, applyAura, type CombatResult } from "@/lib/combat-engine";
import { getDungeonStats, CLAN_BOSS_STATS, HYDRA_STATS } from "@/lib/simulator";
import { calcFinalStats } from "@/lib/utils";

// Generate all combinations of size k from array
function combinations<T>(arr: T[], k: number): T[][] {
  if (k === 0) return [[]];
  if (arr.length < k) return [];
  const [first, ...rest] = arr;
  const withFirst = combinations(rest, k - 1).map((c) => [first, ...c]);
  const withoutFirst = combinations(rest, k);
  return [...withFirst, ...withoutFirst];
}

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { modeId, stage, championIds, wildcard, leaderId } = await req.json();

  // Fetch champions
  const whereClause = wildcard
    ? { userId: Number(session.user.id) }
    : { id: { in: championIds }, userId: Number(session.user.id) };

  const userChampions = await prisma.userChampion.findMany({
    where: whereClause,
    include: { champion: true, artifacts: true },
  });

  if (userChampions.length === 0) {
    return NextResponse.json({ error: "No champions found" }, { status: 400 });
  }

  // Build sim champions with full gear stats — keep full UC data for best team display
  const allSimChampions = userChampions.map((uc) => {
    const c = uc.champion;
    const stats = calcFinalStats(
      { baseHp: c.baseHp, baseAtk: c.baseAtk, baseDef: c.baseDef, baseSpd: c.baseSpd,
        baseCritRate: c.baseCritRate, baseCritDmg: c.baseCritDmg,
        baseResistance: c.baseResistance, baseAccuracy: c.baseAccuracy },
      uc.level, uc.starRank, uc.artifacts as any[]
    );
    return {
      id: uc.id,
      name: c.name,
      hp: stats.hp, atk: stats.atk, def: stats.def, spd: stats.spd,
      critRate: stats.critRate, critDmg: stats.critDmg,
      resistance: stats.resistance, accuracy: stats.accuracy,
      role: c.role ?? "ATK",
      affinity: c.affinity ?? "Magic",
      rarity: c.rarity,
      faction: c.faction,
      imageUrl: c.imageUrl,
      starRank: uc.starRank,
      ascensionLevel: uc.ascensionLevel,
      level: uc.level,
      blessingName: uc.blessingName,
      blessingLevel: uc.blessingLevel,
      skills: Array.isArray(c.skills) ? (c.skills as any[]) : [],
      artifacts: uc.artifacts.map((a) => ({
        setName: a.setName ?? null,
        slot: a.slot,
        quality: a.quality,
        artifactLevel: a.artifactLevel,
        mainStat: a.mainStat,
        mainStatValue: a.mainStatValue,
        substat1Name: a.substat1Name, substat1Value: a.substat1Value,
        substat2Name: a.substat2Name, substat2Value: a.substat2Value,
        substat3Name: a.substat3Name, substat3Value: a.substat3Value,
        substat4Name: a.substat4Name, substat4Value: a.substat4Value,
      })),
    };
  });

  // Boss stats
  let bossHp: number, bossDef: number, bossAtk: number, bossSpd: number, bossRes: number;
  if (modeId === "clanBoss") {
    const s = CLAN_BOSS_STATS[stage as string] ?? CLAN_BOSS_STATS["Brutal"];
    bossHp = s.hp; bossDef = s.def; bossAtk = s.atk; bossSpd = s.spd; bossRes = s.res;
  } else if (modeId === "hydra") {
    const s = HYDRA_STATS[stage as string] ?? HYDRA_STATS["Normal"];
    bossHp = s.hp; bossDef = s.def; bossAtk = 3_000; bossSpd = 110; bossRes = s.res;
  } else {
    const s = getDungeonStats(modeId, Number(stage));
    bossHp = s.hp; bossDef = s.def; bossAtk = Math.round(s.def * 0.6); bossSpd = s.spd; bossRes = s.res;
  }

  const teamSize = modeId === "hydra" ? 6 : 5;
  const maxTurns = (modeId === "clanBoss" || modeId === "hydra") ? 150 : 500;

  // ── Wildcard: simulate every combination ──────────────────────────────────
  if (wildcard) {
    const pool = allSimChampions;
    const combos = combinations(pool, Math.min(teamSize, pool.length));

    // Cap at 50 combinations to avoid timeout (C(10,5)=252, C(8,5)=56, C(7,5)=21)
    const maxCombos = 50;
    const toTest = combos.length > maxCombos
      ? combos.sort(() => Math.random() - 0.5).slice(0, maxCombos)
      : combos;

    interface ComboResult {
      champions: typeof pool;
      result: CombatResult;
      score: number;
    }

    const results: ComboResult[] = [];

    for (const combo of toTest) {
      const result = runCombatEngine({
        modeId, stage,
        champions: combo,
        bossHp, bossDef, bossAtk, bossSpd, bossRes,
        maxTurns,
        leaderId: combo[0]?.id,
      });

      // Score: boss killed = huge bonus, then total damage, then champions alive
      const score = (result.bossKilled ? 1_000_000_000 : 0)
        + result.totalDamage
        + result.championsAlive * 10_000_000;

      results.push({ champions: combo, result, score });
    }

    // Sort by score — best team first
    results.sort((a, b) => b.score - a.score);
    const best = results[0];

    // Build comparison table (top 5)
    const topTeams = results.slice(0, 5).map((r) => ({
      champions: r.champions.map((c) => ({ id: c.id, name: c.name, role: c.role })),
      totalDamage: r.result.totalDamage,
      bossKilled: r.result.bossKilled,
      bossHpPercent: r.result.bossHpPercent,
      championsAlive: r.result.championsAlive,
      totalTurns: r.result.totalTurns,
      estimatedTimeSeconds: r.result.estimatedTimeSeconds,
      score: r.score,
    }));

    return NextResponse.json({
      ...best.result,
      wildcardMode: true,
      totalCombinations: combos.length,
      testedCombinations: toTest.length,
      selectedChampions: best.champions.map((c) => ({ id: c.id, name: c.name, role: c.role })),
      // Full champion details for best team display
      bestTeamDetails: best.champions.map((c) => ({
        id: c.id, name: c.name, role: c.role, affinity: (c as any).affinity,
        rarity: (c as any).rarity, faction: (c as any).faction, imageUrl: (c as any).imageUrl,
        starRank: (c as any).starRank, ascensionLevel: (c as any).ascensionLevel, level: (c as any).level,
        blessingName: (c as any).blessingName, blessingLevel: (c as any).blessingLevel,
        hp: c.hp, atk: c.atk, def: c.def, spd: c.spd,
        critRate: c.critRate, critDmg: c.critDmg, resistance: c.resistance, accuracy: c.accuracy,
        artifacts: (c as any).artifacts ?? [],
        damageDealt: best.result.damageByChampion[c.name] ?? 0,
        turnsPlayed: best.result.turnsPerChampion[c.name] ?? 0,
      })),
      topTeams,
      allFights: results.map((r, i) => ({
        rank: i + 1,
        champions: r.champions.map((c) => ({ id: c.id, name: c.name, role: c.role })),
        totalDamage: r.result.totalDamage,
        bossKilled: r.result.bossKilled,
        bossHpPercent: r.result.bossHpPercent,
        championsAlive: r.result.championsAlive,
        totalTurns: r.result.totalTurns,
        estimatedTimeSeconds: r.result.estimatedTimeSeconds,
        events: r.result.events,
        damageByChampion: r.result.damageByChampion,
        summary: r.result.summary,
        score: r.score,
      })),
      wildcardReasoning: [
        `Tested ${toTest.length} of ${combos.length} possible team combinations`,
        `Best team: ${best.champions.map((c) => c.name).join(", ")}`,
        best.result.bossKilled
          ? `✓ This team kills the boss in ${best.result.totalTurns} turns (~${formatTime(best.result.estimatedTimeSeconds)})`
          : `Best result: ${100 - best.result.bossHpPercent}% boss HP dealt, ${best.result.championsAlive}/${teamSize} survived`,
      ],
    });
  }

  // ── Manual team ───────────────────────────────────────────────────────────
  const selected = allSimChampions.filter((c) => championIds.includes(c.id));
  const result = runCombatEngine({
    modeId, stage,
    champions: selected,
    bossHp, bossDef, bossAtk, bossSpd, bossRes,
    maxTurns,
    leaderId: leaderId ?? selected[0]?.id,
  });

  return NextResponse.json({
    ...result,
    wildcardMode: false,
    selectedChampions: selected.map((c) => ({ id: c.id, name: c.name, role: c.role })),
    bestTeamDetails: selected.map((c) => ({
      id: c.id, name: c.name, role: c.role, affinity: (c as any).affinity,
      rarity: (c as any).rarity, faction: (c as any).faction, imageUrl: (c as any).imageUrl,
      starRank: (c as any).starRank, ascensionLevel: (c as any).ascensionLevel, level: (c as any).level,
      blessingName: (c as any).blessingName, blessingLevel: (c as any).blessingLevel,
      hp: c.hp, atk: c.atk, def: c.def, spd: c.spd,
      critRate: c.critRate, critDmg: c.critDmg, resistance: c.resistance, accuracy: c.accuracy,
      artifacts: (c as any).artifacts ?? [],
      damageDealt: result.damageByChampion[c.name] ?? 0,
      turnsPlayed: result.turnsPerChampion[c.name] ?? 0,
    })),
  });
}

function formatTime(seconds: number): string {
  if (seconds < 60) return `${seconds}s`;
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return s > 0 ? `${m}m ${s}s` : `${m}m`;
}
