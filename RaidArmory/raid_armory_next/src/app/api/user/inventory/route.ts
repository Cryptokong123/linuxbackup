import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

const schema = z.object({
  slot: z.number().int().min(1).max(9),
  slotLabel: z.string(),
  setName: z.string().optional(),
  quality: z.string().optional(),
  artifactLevel: z.number().int().min(0).max(16).optional(),
  mainStat: z.string().optional(),
  mainStatValue: z.number().optional(),
  substat1Name: z.string().optional(), substat1Value: z.number().optional(),
  substat2Name: z.string().optional(), substat2Value: z.number().optional(),
  substat3Name: z.string().optional(), substat3Value: z.number().optional(),
  substat4Name: z.string().optional(), substat4Value: z.number().optional(),
});

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const items = await prisma.inventoryItem.findMany({
    where: { userId: Number(session.user.id) },
    orderBy: [{ slot: "asc" }, { createdAt: "desc" }],
  });
  return NextResponse.json(items);
}

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const body = await req.json();
  const data = schema.parse(body);
  const item = await prisma.inventoryItem.create({
    data: { userId: Number(session.user.id), ...data },
  });
  return NextResponse.json(item, { status: 201 });
}
