import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

const schema = z.object({
  arenaRank: z.string().optional(),
  arenaTier: z.number().int().min(1).max(5).optional(),
  clanName: z.string().max(50).optional(),
  serverRegion: z.string().optional(),
  accountPower: z.number().int().min(0).optional(),
});

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const raw = await prisma.user.findUnique({
    where: { id: Number(session.user.id) },
    include: { dungeonProgress: true, greatHallBonus: true },
  });
  if (!raw) return NextResponse.json({ error: "Not found" }, { status: 404 });
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { passwordHash, ...user } = raw;

  return NextResponse.json(user);
}

export async function PATCH(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const data = schema.parse(body);

  const raw = await prisma.user.update({
    where: { id: Number(session.user.id) },
    data,
  });
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { passwordHash, ...user } = raw;

  return NextResponse.json(user);
}
