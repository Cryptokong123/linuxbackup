import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const passwordHash = await bcrypt.hash("RaidArmory123!", 12);

  const user = await prisma.user.upsert({
    where: { username: "demoraider" },
    update: {},
    create: {
      email: "demo@raidarmory.com",
      passwordHash,
      username: "demoraider",
      arenaRank: "Gold",
      arenaTier: 3,
      clanName: "Shadow Legion",
      serverRegion: "Global",
      accountPower: 4200000,
    },
  });

  await prisma.dungeonProgress.upsert({
    where: { userId: user.id },
    update: {},
    create: {
      userId: user.id,
      dragon: 20,
      iceGolem: 18,
      spider: 17,
      fireKnight: 15,
      minotaur: 12,
      clanBossDifficulty: 4,
      hydraDifficulty: 2,
      demonLord: 10,
      sandDevil: 8,
      ironTwins: 6,
    },
  });

  await prisma.greatHallBonus.upsert({
    where: { userId: user.id },
    update: {},
    create: {
      userId: user.id,
      hp: 10,
      atk: 8,
      def: 9,
      spd: 5,
      critRate: 7,
      critDmg: 6,
      resistance: 4,
      accuracy: 5,
    },
  });

  // Add some champions to the roster
  const champions = await prisma.champion.findMany({ take: 8 });
  for (const champ of champions) {
    await prisma.userChampion.upsert({
      where: { id: (await prisma.userChampion.findFirst({ where: { userId: user.id, championId: champ.id } }))?.id ?? 0 },
      update: {},
      create: {
        userId: user.id,
        championId: champ.id,
        starRank: 6,
        ascensionLevel: 5,
        level: 60,
        blessingName: "Brimstone",
        blessingLevel: 4,
      },
    });
  }

  console.log("Demo user created:");
  console.log("  Username: demoraider");
  console.log("  Email:    demo@raidarmory.com");
  console.log("  Password: RaidArmory123!");
  console.log(`  Armory:   http://localhost:3000/u/demoraider`);
}

main().catch(console.error).finally(() => prisma.$disconnect());
