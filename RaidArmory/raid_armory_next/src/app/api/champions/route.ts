import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const search = searchParams.get("search") || "";
  const faction = searchParams.get("faction") || "";
  const rarity = searchParams.get("rarity") || "";
  const affinity = searchParams.get("affinity") || "";
  const role = searchParams.get("role") || "";

  const champions = await prisma.champion.findMany({
    where: {
      name: search ? { contains: search, mode: "insensitive" } : undefined,
      faction: faction ? faction : undefined,
      rarity: rarity ? rarity : undefined,
      affinity: affinity ? affinity : undefined,
      role: role ? role : undefined,
    },
    orderBy: [{ rarity: "desc" }, { name: "asc" }],
  });

  return NextResponse.json(champions);
}
