import { PrismaClient } from '@prisma/client';
import * as fs from 'fs';
import * as path from 'path';

const prisma = new PrismaClient();

interface OpteryBroker {
  name: string;
  category: string;
  email?: string;
  optOutUrl?: string;
  region: 'US' | 'EU' | 'UK';
}

async function scrapeOpteryDirectory() {
  console.log('🚀 Starting Optery directory import...\n');
  console.log('📝 Note: This script expects a JSON file with Optery broker data');
  console.log('   You can extract this from: https://www.optery.com/data-brokers/\n');

  // Check if JSON file exists
  const jsonPath = path.join(process.cwd(), 'data', 'optery-brokers.json');
  
  if (!fs.existsSync(jsonPath)) {
    console.log('❌ JSON file not found at:', jsonPath);
    console.log('\n📥 To create this file:');
    console.log('   1. Visit https://www.optery.com/data-brokers/');
    console.log('   2. Open browser DevTools (F12)');
    console.log('   3. Look for API calls or extract data from page');
    console.log('   4. Save as: data/optery-brokers.json');
    console.log('\n💡 Expected format:');
    console.log('   [');
    console.log('     {');
    console.log('       "name": "Broker Name",');
    console.log('       "category": "People Search",');
    console.log('       "email": "privacy@broker.com",');
    console.log('       "optOutUrl": "https://broker.com/opt-out",');
    console.log('       "region": "US"');
    console.log('     }');
    console.log('   ]');
    return;
  }

  // Read and parse JSON
  const jsonContent = fs.readFileSync(jsonPath, 'utf-8');
  const brokers: OpteryBroker[] = JSON.parse(jsonContent);

  console.log(`📊 Found ${brokers.length} brokers in JSON\n`);

  let imported = 0;
  let skipped = 0;
  let errors = 0;

  for (const broker of brokers) {
    try {
      if (!broker.name) {
        console.log(`⚠️  Skipping record - missing name`);
        skipped++;
        continue;
      }

      // Skip if no email (we need email for automation)
      if (!broker.email) {
        console.log(`⚠️  Skipping ${broker.name} - no email address`);
        skipped++;
        continue;
      }

      // Check if broker already exists
      const existing = await prisma.dataBroker.findFirst({
        where: {
          OR: [
            { name: { equals: broker.name, mode: 'insensitive' } },
            { contactEmail: { equals: broker.email, mode: 'insensitive' } },
          ],
        },
      });

      if (existing) {
        console.log(`⏭️  Skipping duplicate: ${broker.name}`);
        skipped++;
        continue;
      }

      // Determine template type based on region
      const templateType = broker.region === 'US' ? 'CCPA' : 'GDPR';

      // Create broker
      await prisma.dataBroker.create({
        data: {
          name: broker.name,
          category: broker.category || 'People Search',
          region: broker.region || 'US',
          contactEmail: broker.email.toLowerCase(),
          removalUrl: broker.optOutUrl || null,
          templateType,
          eraserSourceId: `optery-${broker.name.toLowerCase().replace(/[^a-z0-9]/g, '-')}`,
        },
      });

      console.log(`✅ Imported: ${broker.name} (${broker.region})`);
      imported++;
    } catch (error: any) {
      console.error(`❌ Error importing ${broker.name}:`, error.message);
      errors++;
    }
  }

  console.log('\n' + '='.repeat(60));
  console.log('📊 Import Summary:');
  console.log('='.repeat(60));
  console.log(`✅ Successfully imported: ${imported}`);
  console.log(`⏭️  Skipped (duplicates/no email): ${skipped}`);
  console.log(`❌ Errors:                ${errors}`);
  console.log(`📈 Total processed:       ${brokers.length}`);
  console.log('='.repeat(60));

  // Get updated totals
  const totals = await prisma.dataBroker.groupBy({
    by: ['region'],
    _count: true,
  });

  console.log('\n📊 Updated Database Totals:');
  totals.forEach(({ region, _count }) => {
    console.log(`   ${region}: ${_count} brokers`);
  });

  const total = await prisma.dataBroker.count();
  console.log(`   TOTAL: ${total} brokers\n`);
}

scrapeOpteryDirectory()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
