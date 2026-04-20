import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function PUT(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const uc = await prisma.userChampion.findFirst({
    where: { id: Number(id), userId: Number(session.user.id) },
  });
  if (!uc) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const body = await req.json();

  const relic = await prisma.relic.upsert({
    where: { userChampionId: Number(id) },
    update: body,
    create: { userChampionId: Number(id), ...body },
  });

  return NextResponse.json(relic);
}

export async function DELETE(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const uc = await prisma.userChampion.findFirst({
    where: { id: Number(id), userId: Number(session.user.id) },
  });
  if (!uc) return NextResponse.json({ error: "Not found" }, { status: 404 });

  await prisma.relic.deleteMany({ where: { userChampionId: Number(id) } });
  return NextResponse.json({ success: true });
}
