import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

const artifactSchema = z.object({
  slot: z.number().int().min(1).max(9),
  setName: z.string().optional(),
  quality: z.string().optional(),
  artifactLevel: z.number().int().min(0).max(16).optional(),
  mainStat: z.string().optional(),
  mainStatValue: z.number().optional(),
  substat1Name: z.string().optional(),
  substat1Value: z.number().optional(),
  substat2Name: z.string().optional(),
  substat2Value: z.number().optional(),
  substat3Name: z.string().optional(),
  substat3Value: z.number().optional(),
  substat4Name: z.string().optional(),
  substat4Value: z.number().optional(),
});

export async function PUT(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const uc = await prisma.userChampion.findFirst({
    where: { id: Number(id), userId: Number(session.user.id) },
  });
  if (!uc) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const body = await req.json();
  const artifact = artifactSchema.parse(body);

  const existing = await prisma.artifact.findFirst({
    where: { userChampionId: Number(id), slot: artifact.slot },
  });

  const result = existing
    ? await prisma.artifact.update({ where: { id: existing.id }, data: artifact })
    : await prisma.artifact.create({ data: { userChampionId: Number(id), ...artifact } });

  return NextResponse.json(result);
}
