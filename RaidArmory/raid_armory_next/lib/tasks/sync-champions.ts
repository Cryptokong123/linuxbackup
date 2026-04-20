/**
 * Champion sync task — fetches champion data from community sources
 * and upserts into the database.
 *
 * Run: npm run sync:champions
 *
 * Sources:
 *   - GitHub: Da-Teach/RaidStaticData (primary JSON)
 *   - raid.guide/en/stats (base stats scrape)
 */

import { PrismaClient } from "@prisma/client";
import axios from "axios";

const prisma = new PrismaClient();

interface RawChampion {
  name: string;
  faction?: string;
  rarity?: string;
  affinity?: string;
  role?: string;
  baseHp?: number;
  baseAtk?: number;
  baseDef?: number;
  baseSpd?: number;
  baseCritRate?: number;
  baseCritDmg?: number;
  baseResistance?: number;
  baseAccuracy?: number;
  imageUrl?: string;
  skills?: Array<{ name: string; description: string }>;
}

// Attempt to fetch from the community JSON dataset
async function fetchFromGitHub(): Promise<RawChampion[]> {
  try {
    const res = await axios.get(
      "https://raw.githubusercontent.com/Da-Teach/RaidStaticData/main/champions.json",
      { timeout: 15000 }
    );
    const data = res.data;
    if (!Array.isArray(data)) return [];

    return data.map((c: any) => ({
      name: c.name,
      faction: c.faction,
      rarity: c.rarity,
      affinity: c.affinity,
      role: c.role,
      baseHp: c.baseHp ?? c.base_hp ?? 0,
      baseAtk: c.baseAtk ?? c.base_atk ?? 0,
      baseDef: c.baseDef ?? c.base_def ?? 0,
      baseSpd: c.baseSpd ?? c.base_spd ?? 0,
      baseCritRate: c.baseCritRate ?? c.base_crit_rate ?? 15,
      baseCritDmg: c.baseCritDmg ?? c.base_crit_dmg ?? 50,
      baseResistance: c.baseResistance ?? c.base_resistance ?? 30,
      baseAccuracy: c.baseAccuracy ?? c.base_accuracy ?? 0,
      imageUrl: c.imageUrl ?? c.image_url,
      skills: c.skills ?? [],
    }));
  } catch (err) {
    console.warn("GitHub fetch failed:", (err as Error).message);
    return [];
  }
}

async function syncChampions() {
  console.log("Starting champion sync...");

  const champions = await fetchFromGitHub();

  if (champions.length === 0) {
    console.log("No data fetched — skipping sync. Check data source availability.");
    return;
  }

  let created = 0;
  let updated = 0;

  for (const c of champions) {
    if (!c.name) continue;

    const existing = await prisma.champion.findUnique({ where: { name: c.name } });

    if (!existing) {
      await prisma.champion.create({ data: c as any });
      created++;
    } else {
      await prisma.champion.update({ where: { name: c.name }, data: c as any });
      updated++;
    }
  }

  console.log(`Sync complete: ${created} created, ${updated} updated.`);
}

syncChampions()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
