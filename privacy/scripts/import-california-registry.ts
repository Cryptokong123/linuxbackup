import { PrismaClient } from '@prisma/client';
import * as fs from 'fs';
import * as path from 'path';
import { parse } from 'csv-parse/sync';

const prisma = new PrismaClient();

interface CaliforniaBroker {
  name: string;
  email: string;
  website?: string;
  category?: string;
}

async function importCaliforniaRegistry() {
  console.log('🚀 Starting California DELETE Act Registry import...\n');

  // Check if CSV file exists
  const csvPath = path.join(process.cwd(), 'data', 'california-registry.csv');
  
  if (!fs.existsSync(csvPath)) {
    console.log('❌ CSV file not found at:', csvPath);
    console.log('\n📥 Please download the registry from:');
    console.log('   https://cppa.ca.gov/data_broker_registry');
    console.log('\n💡 Save it as: data/california-registry.csv');
    return;
  }

  // Read and parse CSV
  const csvContent = fs.readFileSync(csvPath, 'utf-8');
  const records = parse(csvContent, {
    columns: true,
    skip_empty_lines: true,
    trim: true,
  });

  console.log(`📊 Found ${records.length} brokers in CSV\n`);

  let imported = 0;
  let skipped = 0;
  let errors = 0;

  for (const record of records) {
    try {
      // Extract data (adjust field names based on actual CSV structure)
      const name = record['Business Name'] || record['Name'] || record['Company Name'];
      const email = record['Email'] || record['Contact Email'] || record['email'];
      const website = record['Website'] || record['URL'] || record['website'];
      
      if (!name || !email) {
        console.log(`⚠️  Skipping record - missing name or email`);
        skipped++;
        continue;
      }

      // Check if broker already exists
      const existing = await prisma.dataBroker.findFirst({
        where: {
          OR: [
            { name: { equals: name, mode: 'insensitive' } },
            { contactEmail: { equals: email, mode: 'insensitive' } },
          ],
        },
      });

      if (existing) {
        console.log(`⏭️  Skipping duplicate: ${name}`);
        skipped++;
        continue;
      }

      // Determine category (default to 'People Search')
      const category = record['Category'] || 'People Search';

      // Create broker
      await prisma.dataBroker.create({
        data: {
          name,
          category,
          region: 'US',
          contactEmail: email.toLowerCase(),
          removalUrl: website || null,
          templateType: 'CCPA',
          eraserSourceId: `california-${name.toLowerCase().replace(/[^a-z0-9]/g, '-')}`,
        },
      });

      console.log(`✅ Imported: ${name}`);
      imported++;
    } catch (error: any) {
      console.error(`❌ Error importing broker:`, error.message);
      errors++;
    }
  }

  console.log('\n' + '='.repeat(60));
  console.log('📊 Import Summary:');
  console.log('='.repeat(60));
  console.log(`✅ Successfully imported: ${imported}`);
  console.log(`⏭️  Skipped (duplicates):  ${skipped}`);
  console.log(`❌ Errors:                ${errors}`);
  console.log(`📈 Total processed:       ${records.length}`);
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

importCaliforniaRegistry()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
