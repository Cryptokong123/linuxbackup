import { PrismaClient } from '@prisma/client';
import * as fs from 'fs';
import * as yaml from 'yaml';
import * as path from 'path';

const prisma = new PrismaClient();

interface BrokerData {
  name: string;
  region: string;
  type: string;
  email: string;
  optOutUrl?: string;
  templateType: 'GDPR' | 'CCPA' | 'GENERIC';
}

interface YAMLData {
  brokers: BrokerData[];
}

async function importEUUKExpansion2() {
  console.log('🚀 Starting EU/UK broker expansion 2 import...\n');

  // Read the YAML file
  const yamlPath = path.join(process.cwd(), 'data', 'eu-uk-brokers-expansion-2.yaml');
  const fileContents = fs.readFileSync(yamlPath, 'utf8');
  const data: YAMLData = yaml.parse(fileContents);

  console.log(`📄 Found ${data.brokers.length} brokers in expansion file\n`);

  let imported = 0;
  let skipped = 0;
  let errors = 0;

  for (const broker of data.brokers) {
    try {
      // Check if broker already exists
      const existing = await prisma.dataBroker.findFirst({
        where: {
          name: broker.name,
        },
      });

      if (existing) {
        console.log(`⏭️  Skipping ${broker.name} (already exists)`);
        skipped++;
        continue;
      }

      // Create the broker
      await prisma.dataBroker.create({
        data: {
          name: broker.name,
          region: broker.region as 'US' | 'UK' | 'EU',
          category: broker.type,
          contactEmail: broker.email,
          removalUrl: broker.optOutUrl || null,
          templateType: broker.templateType,
          eraserSourceId: `expansion2-${broker.name.toLowerCase().replace(/[^a-z0-9]/g, '-')}`,
        },
      });

      console.log(`✅ Imported ${broker.name} (${broker.region})`);
      imported++;
    } catch (error) {
      console.error(`❌ Error importing ${broker.name}:`, error);
      errors++;
    }
  }

  // Get final statistics
  const stats = {
    total: await prisma.dataBroker.count(),
    us: await prisma.dataBroker.count({ where: { region: 'US' } }),
    eu: await prisma.dataBroker.count({ where: { region: 'EU' } }),
    uk: await prisma.dataBroker.count({ where: { region: 'UK' } }),
  };

  console.log('\n📊 Import Summary:');
  console.log(`   ✅ Imported: ${imported}`);
  console.log(`   ⏭️  Skipped: ${skipped}`);
  console.log(`   ❌ Errors: ${errors}`);
  console.log('\n📈 Database Statistics:');
  console.log(`   Total Brokers: ${stats.total}`);
  console.log(`   US: ${stats.us}`);
  console.log(`   EU: ${stats.eu}`);
  console.log(`   UK: ${stats.uk}`);
  console.log('\n✨ EU/UK expansion 2 import complete!');
}

importEUUKExpansion2()
  .catch((e) => {
    console.error('Fatal error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
