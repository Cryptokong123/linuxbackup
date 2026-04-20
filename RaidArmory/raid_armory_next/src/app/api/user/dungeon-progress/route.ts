import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function PATCH(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const data = await req.json();

  const progress = await prisma.dungeonProgress.upsert({
    where: { userId: Number(session.user.id) },
    update: data,
    create: { userId: Number(session.user.id), ...data },
  });

  return NextResponse.json(progress);
}
