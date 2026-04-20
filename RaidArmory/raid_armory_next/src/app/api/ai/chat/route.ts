import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import OpenAI from "openai";

const SYSTEM_PROMPT = `You are an expert RAID: Shadow Legends advisor. You have deep knowledge of champion kits, dungeon mechanics, team synergies, gear optimization, and the current meta.

The user's full armory context will be provided at the start of the conversation. Use it to give specific, personalized advice.

When giving team recommendations:
- Reference the user's actual champions by name
- Consider their gear stats when assessing viability
- Note speed requirements, gear gaps, and upgrade priorities
- Be concise but specific — no generic advice

Content areas you cover: Clan Boss (UNM/NM), Spider's Den, Dragon's Lair, Fire Knight's Castle, Hydra, Arena, Doom Tower, Faction Wars.`;

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

  const { messages, includeArmory } = await req.json();

  let armoryContext = "";

  if (includeArmory) {
    const [userChampions, profile, inventory] = await Promise.all([
      prisma.userChampion.findMany({
        where: { userId: Number(session.user.id) },
        include: { champion: true, artifacts: true },
      }),
      prisma.user.findUnique({ where: { id: Number(session.user.id) } }),
      prisma.inventoryItem.findMany({ where: { userId: Number(session.user.id) } }),
    ]);

    const rosterSummary = userChampions.map((uc) => {
      const gearSummary = uc.artifacts
        .filter((a) => a.mainStat)
        .map((a) => `Slot${a.slot}:${a.setName ?? "?"}(${a.mainStat}=${a.mainStatValue ?? "?"}${
          a.substat1Name ? `,${a.substat1Name}=${a.substat1Value}` : ""
        }${a.substat2Name ? `,${a.substat2Name}=${a.substat2Value}` : ""
        }${a.substat3Name ? `,${a.substat3Name}=${a.substat3Value}` : ""
        }${a.substat4Name ? `,${a.substat4Name}=${a.substat4Value}` : ""})`).join(" | ");

      return {
        name: uc.champion.name,
        faction: uc.champion.faction,
        rarity: uc.champion.rarity,
        role: uc.champion.role,
        affinity: uc.champion.affinity,
        stars: uc.starRank,
        ascension: uc.ascensionLevel,
        level: uc.level,
        blessing: uc.blessingName ? `${uc.blessingName} Lv${uc.blessingLevel}` : null,
        gear: gearSummary || "no gear",
      };
    });

    const inventorySummary = inventory.map((i) =>
      `${i.setName ?? "?"} ${i.slotLabel}(${i.mainStat ?? "?"}=${i.mainStatValue ?? "?"},Q:${i.quality ?? "?"},+${i.artifactLevel ?? 0})`
    ).join(", ");

    armoryContext = `
=== PLAYER ARMORY ===
Arena: ${profile?.arenaRank} ${profile?.arenaTier} | Clan: ${profile?.clanName ?? "none"} | Region: ${profile?.serverRegion ?? "?"}
Account Power: ${profile?.accountPower?.toLocaleString() ?? "?"}

ROSTER (${rosterSummary.length} champions):
${JSON.stringify(rosterSummary, null, 2)}

INVENTORY (unequipped gear, ${inventory.length} items):
${inventorySummary || "empty"}
=== END ARMORY ===`;
  }

  const systemWithContext = armoryContext
    ? `${SYSTEM_PROMPT}\n\n${armoryContext}`
    : SYSTEM_PROMPT;

  const completion = await openai.chat.completions.create({
    model: process.env.OPENAI_MODEL || "gpt-4o-mini",
    messages: [
      { role: "system", content: systemWithContext },
      ...messages,
    ],
    max_tokens: 1500,
  });

  return NextResponse.json({
    message: completion.choices[0]?.message?.content ?? "No response.",
  });
}
