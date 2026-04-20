import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const uc = await prisma.userChampion.findFirst({
    where: { id: Number(id), userId: Number(session.user.id) },
  });
  if (!uc) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const data = await req.json();
  const updated = await prisma.userChampion.update({
    where: { id: Number(id) },
    data,
    include: { champion: true, artifacts: true, relic: true },
  });

  return NextResponse.json(updated);
}

export async function DELETE(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const uc = await prisma.userChampion.findFirst({
    where: { id: Number(id), userId: Number(session.user.id) },
  });
  if (!uc) return NextResponse.json({ error: "Not found" }, { status: 404 });

  await prisma.userChampion.delete({ where: { id: Number(id) } });
  return NextResponse.json({ success: true });
}
