import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { Metadata } from "next";
import { ArmoryClient } from "./armory-client";

interface Props {
  params: Promise<{ username: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { username } = await params;
  const user = await prisma.user.findUnique({ where: { username } });
  if (!user) return { title: "Not Found" };
  return {
    title: `${user.username}'s Armory — RaidArmory`,
    description: `View ${user.username}'s RAID: Shadow Legends champion roster and account overview.`,
    openGraph: {
      title: `${user.username}'s Armory`,
      description: `${user.username}'s RAID: Shadow Legends roster on RaidArmory`,
      type: "profile",
    },
  };
}

export default async function ArmoryPage({ params }: Props) {
  const { username } = await params;
  const user = await prisma.user.findUnique({
    where: { username },
    include: {
      userChampions: {
        include: { champion: true, artifacts: true },
        orderBy: [{ starRank: "desc" }, { level: "desc" }],
      },
      dungeonProgress: true,
      greatHallBonus: true,
    },
  });

  if (!user) notFound();

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { passwordHash, ...safeUser } = user;
  return <ArmoryClient user={safeUser as any} />;
}
