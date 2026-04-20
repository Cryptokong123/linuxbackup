import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

const schema = z.object({ description: z.string().min(10).max(500) });

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const session = await getServerSession(authOptions);
  const body = await req.json();
  const { description } = schema.parse(body);

  await prisma.dataCorrectionRequest.create({
    data: {
      championId: Number(id),
      userId: session?.user?.id ? Number(session.user.id) : null,
      description,
    },
  });

  return NextResponse.json({ success: true }, { status: 201 });
}
