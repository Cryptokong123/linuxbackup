import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

const schema = z.object({
  championId: z.number().int(),
  starRank: z.number().int().min(1).max(6).default(6),
  ascensionLevel: z.number().int().min(0).max(6).default(0),
  level: z.number().int().min(1).max(60).default(60),
  masteries: z.record(z.any()).default({}),
  blessingName: z.string().optional(),
  blessingLevel: z.number().int().min(1).max(10).default(1),
});

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const userChampions = await prisma.userChampion.findMany({
    where: { userId: Number(session.user.id) },
    include: { champion: true, artifacts: true, relic: true },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json(userChampions);
}

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const data = schema.parse(body);

  const existing = await prisma.userChampion.findFirst({
    where: { userId: Number(session.user.id), championId: data.championId },
  });
  if (existing) {
    return NextResponse.json({ error: "Champion already in roster" }, { status: 409 });
  }

  const userChampion = await prisma.userChampion.create({
    data: { userId: Number(session.user.id), ...data },
    include: { champion: true, artifacts: true },
  });

  return NextResponse.json(userChampion, { status: 201 });
}
