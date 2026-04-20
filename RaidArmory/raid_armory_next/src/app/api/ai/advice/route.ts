import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import OpenAI from "openai";

const SYSTEM_PROMPT = `You are an expert RAID: Shadow Legends advisor with deep knowledge of the current meta, all champion roles and kits, dungeon mechanics, and team building strategy.

The user will provide their champion roster. Your job is to suggest the best team compositions for each major content type: Clan Boss (UNM/NM), Spider's Den, Dragon's Lair, Fire Knight's Castle, Hydra, and Arena.

For each team suggestion:
- List the champions and their roles in the team
- Briefly explain the synergy
- Note any gear requirements (e.g. "your Arbiter needs to be speed-tuned above 190")
- Flag any missing pieces in their roster that would upgrade the team

Be specific, practical, and concise. Avoid generic advice. Format your response with clear sections for each content type.`;

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

  const userChampions = await prisma.userChampion.findMany({
    where: { userId: Number(session.user.id) },
    include: { champion: true },
  });

  if (userChampions.length === 0) {
    return NextResponse.json({ error: "No champions in roster" }, { status: 400 });
  }

  const rosterSummary = userChampions.map((uc) => ({
    name: uc.champion.name,
    faction: uc.champion.faction,
    rarity: uc.champion.rarity,
    role: uc.champion.role,
    affinity: uc.champion.affinity,
    stars: uc.starRank,
    ascension: uc.ascensionLevel,
    level: uc.level,
  }));

  const userMessage = `Here is my champion roster:\n${JSON.stringify(rosterSummary, null, 2)}\n\nPlease suggest the best teams for each content type.`;

  const completion = await openai.chat.completions.create({
    model: process.env.OPENAI_MODEL || "gpt-4o-mini",
    messages: [
      { role: "system", content: SYSTEM_PROMPT },
      { role: "user", content: userMessage },
    ],
    max_tokens: 2000,
  });

  const advice = completion.choices[0]?.message?.content || "No advice generated.";
  return NextResponse.json({ advice });
}
