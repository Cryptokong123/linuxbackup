/**
 * Full champion sync from raid.guide/en/stats (705+ champions with full stats)
 * + avatar images from PatPat1567/RaidShadowLegendsData (571 champions)
 *
 * Run: npx tsx scripts/sync-all-champions.ts
 */

import { PrismaClient } from "@prisma/client";
import axios from "axios";
import * as cheerio from "cheerio";

const prisma = new PrismaClient();

const STATS_URL = "https://raid.guide/en/stats";
const AVATAR_BASE_URL =
  "https://raw.githubusercontent.com/PatPat1567/RaidShadowLegendsData/master/champions-base-info.json";
const RAID_GUIDE_BASE = "https://raid.guide";

const ROLE_MAP: Record<string, string> = {
  attack: "ATK",
  atk: "ATK",
  defense: "DEF",
  def: "DEF",
  hp: "HP",
  support: "Support",
};

const RARITY_MAP: Record<string, string> = {
  common: "Common",
  uncommon: "Uncommon",
  rare: "Rare",
  epic: "Epic",
  legendary: "Legendary",
  mythical: "Mythical",
};

const AFFINITY_MAP: Record<string, string> = {
  magic: "Magic",
  force: "Force",
  spirit: "Spirit",
  void: "Void",
};

const FACTION_MAP: Record<string, string> = {
  "The Sacred Order": "Sacred Order",
  "Orcs": "Ogryn Tribes",
  "Knights Revenant": "Knight Revenant",
};

function normaliseFaction(f: string): string {
  return FACTION_MAP[f] ?? f;
}

function parseNum(v: string | undefined): number {
  if (!v) return 0;
  return parseFloat(v.replace(/,/g, "").replace(/%/g, "")) || 0;
}

interface ChampionRow {
  name: string;
  slug: string;
  rarity: string;
  affinity: string;
  role: string;
  imageUrl: string;
  baseHp: number;
  baseAtk: number;
  baseDef: number;
  baseSpd: number;
  baseCritRate: number;
  baseCritDmg: number;
  baseResistance: number;
  baseAccuracy: number;
}

async function scrapeRaidGuide(): Promise<ChampionRow[]> {
  console.log("Fetching raid.guide/en/stats...");
  const res = await axios.get(STATS_URL, {
    headers: { "User-Agent": "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36" },
    timeout: 30000,
  });

  const $ = cheerio.load(res.data);
  const champions: ChampionRow[] = [];

  $("table tr").each((_, row) => {
    const tds = $(row).find("td");
    if (tds.length < 9) return;

    const firstTd = $(tds[0]);
    const link = firstTd.find("a.champion");

    const name = firstTd.find("a.simple-champion-link").text().trim();
    if (!name) return;

    const slug = link.attr("data-slug") ?? "";
    const rarity = RARITY_MAP[link.attr("data-rarity") ?? ""] ?? "";
    const affinity = AFFINITY_MAP[link.attr("data-element") ?? ""] ?? "";

    // Role comes from class list: "champion legendary void support aura-speed size-micro"
    const classes = (link.attr("class") ?? "").split(" ");
    const roleRaw = classes.find((c) =>
      ["attack", "defense", "hp", "support"].includes(c)
    ) ?? "";
    const role = ROLE_MAP[roleRaw] ?? "";

    // Image — prefer webp source, fallback to jpg
    const picture = link.find("picture");
    const webpSrc = picture.find("source[type='image/webp']").attr("srcset") ?? "";
    const jpgSrc = picture.find("source[type='image/jpeg']").attr("srcset") ?? "";
    const imgPath = webpSrc || jpgSrc;
    const imageUrl = imgPath ? `${RAID_GUIDE_BASE}${imgPath}` : "";

    const statCells = tds.toArray().slice(1).map((td) => $(td).text().trim());

    champions.push({
      name,
      slug,
      rarity,
      affinity,
      role,
      imageUrl,
      baseHp: parseNum(statCells[0]),
      baseAtk: parseNum(statCells[1]),
      baseDef: parseNum(statCells[2]),
      baseSpd: parseNum(statCells[3]),
      baseCritRate: parseNum(statCells[4]) || 15,
      baseCritDmg: parseNum(statCells[5]) || 50,
      baseResistance: parseNum(statCells[6]) || 30,
      baseAccuracy: parseNum(statCells[7]) || 0,
    });
  });

  return champions;
}

async function fetchAvatarMap(): Promise<Record<string, string>> {
  console.log("Fetching avatar URLs from PatPat1567/RaidShadowLegendsData...");
  try {
    const res = await axios.get(AVATAR_BASE_URL, { timeout: 15000 });
    const data: Record<string, any> = res.data;
    const map: Record<string, string> = {};
    for (const [name, info] of Object.entries(data)) {
      if (info.avatarUrl) map[name.toLowerCase()] = info.avatarUrl;
    }
    return map;
  } catch {
    console.warn("Could not fetch avatar map, skipping.");
    return {};
  }
}

async function fetchFactionMap(): Promise<Record<string, string>> {
  console.log("Fetching faction data from PatPat1567/RaidShadowLegendsData...");
  try {
    const res = await axios.get(AVATAR_BASE_URL, { timeout: 15000 });
    const data: Record<string, any> = res.data;
    const map: Record<string, string> = {};
    for (const [name, info] of Object.entries(data)) {
      if (info.faction) map[name.toLowerCase()] = normaliseFaction(info.faction);
    }
    return map;
  } catch {
    return {};
  }
}

async function main() {
  const [champions, avatarMap, factionMap] = await Promise.all([
    scrapeRaidGuide(),
    fetchAvatarMap(),
    fetchFactionMap(),
  ]);

  console.log(`\nParsed ${champions.length} champions from raid.guide`);
  console.log(`Avatar map: ${Object.keys(avatarMap).length} entries`);
  console.log(`Faction map: ${Object.keys(factionMap).length} entries`);
  console.log("\nSyncing to database...\n");

  let created = 0;
  let updated = 0;
  let failed = 0;

  for (let i = 0; i < champions.length; i++) {
    const c = champions[i];
    process.stdout.write(`\r[${i + 1}/${champions.length}] ${c.name.padEnd(40)}`);

    const nameLower = c.name.toLowerCase();

    // Prefer the github avatar (higher quality portrait) over raid.guide thumbnail
    const imageUrl = avatarMap[nameLower] || c.imageUrl || null;
    const faction = factionMap[nameLower] || null;

    const data = {
      name: c.name,
      faction,
      rarity: c.rarity || null,
      affinity: c.affinity || null,
      role: c.role || null,
      imageUrl,
      baseHp: c.baseHp,
      baseAtk: c.baseAtk,
      baseDef: c.baseDef,
      baseSpd: c.baseSpd,
      baseCritRate: c.baseCritRate,
      baseCritDmg: c.baseCritDmg,
      baseResistance: c.baseResistance,
      baseAccuracy: c.baseAccuracy,
    };

    try {
      const existing = await prisma.champion.findUnique({ where: { name: c.name } });
      if (existing) {
        await prisma.champion.update({ where: { name: c.name }, data });
        updated++;
      } else {
        await prisma.champion.create({ data });
        created++;
      }
    } catch (err) {
      failed++;
    }
  }

  console.log(`\n\n✓ Sync complete:`);
  console.log(`  Created : ${created}`);
  console.log(`  Updated : ${updated}`);
  console.log(`  Failed  : ${failed}`);
  console.log(`  Total   : ${champions.length}`);

  // Show coverage stats
  const withImages = champions.filter((c) => avatarMap[c.name.toLowerCase()] || c.imageUrl).length;
  const withFaction = champions.filter((c) => factionMap[c.name.toLowerCase()]).length;
  console.log(`\n  With images  : ${withImages}/${champions.length}`);
  console.log(`  With faction : ${withFaction}/${champions.length}`);
}

main().catch(console.error).finally(() => prisma.$disconnect());
