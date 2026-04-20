import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ id: string; artifactId: string }> }
) {
  const { id, artifactId } = await params;
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  // Verify ownership
  const uc = await prisma.userChampion.findFirst({
    where: { id: Number(id), userId: Number(session.user.id) },
  });
  if (!uc) return NextResponse.json({ error: "Not found" }, { status: 404 });

  await prisma.artifact.delete({ where: { id: Number(artifactId) } });
  return NextResponse.json({ success: true });
}
