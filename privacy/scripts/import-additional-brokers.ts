import { readFileSync } from 'fs';
import { parse } from 'yaml';
import { prisma } from '../lib/prisma';
import { Region, TemplateType } from '@prisma/client';

interface BrokerYaml {
  id: string;
  name: string;
  email: string;
  website: string;
  opt_out_url?: string;
  region: string;
  category: string;
}

interface BrokersData {
  brokers: BrokerYaml[];
}

function mapRegion(region: string): Region {
  const normalized = region.toLowerCase();
  if (normalized === 'us') return Region.US;
  if (normalized === 'uk') return Region.UK;
  if (normalized === 'eu') return Region.EU;
  // For global brokers, we'll use US as default
  return Region.US;
}

function determineTemplateType(region: string): TemplateType {
  const normalized = region.toLowerCase();
  
  // EU/UK brokers get GDPR template
  if (normalized === 'eu' || normalized === 'uk') return TemplateType.GDPR;
  
  // US brokers get CCPA template (California law applies to many US brokers)
  if (normalized === 'us') return TemplateType.CCPA;
  
  // Global brokers get GENERIC template (covers multiple jurisdictions)
  if (normalized === 'global') return TemplateType.GENERIC;
  
  // Default to GENERIC for unknown regions
  return TemplateType.GENERIC;
}

async function importAdditionalBrokers() {
  try {
    console.log('Reading additional-brokers.yaml file...');
    const yamlContent = readFileSync('./data/additional-brokers.yaml', 'utf8');
    const data = parse(yamlContent) as BrokersData;

    console.log(`Found ${data.brokers.length} additional brokers to import`);

    let imported = 0;
    let skipped = 0;
    let updated = 0;

    for (const broker of data.brokers) {
      try {
        // Check if broker already exists
        const existing = await prisma.dataBroker.findUnique({
          where: { eraserSourceId: broker.id }
        });

        if (existing) {
          console.log(`Skipping ${broker.name} - already exists`);
          skipped++;
          continue;
        }

        // Create new broker
        await prisma.dataBroker.create({
          data: {
            name: broker.name,
            category: broker.category,
            region: mapRegion(broker.region),
            contactEmail: broker.email,
            removalUrl: broker.opt_out_url || null,
            templateType: determineTemplateType(broker.region),
            eraserSourceId: broker.id
          }
        });

        console.log(`Imported ${broker.name} (${broker.region.toUpperCase()})`);
        imported++;
      } catch (error) {
        console.error(`Error importing ${broker.name}:`, error);
      }
    }

    console.log(`\nImport complete!`);
    console.log(`Imported: ${imported}`);
    console.log(`Skipped: ${skipped}`);
    console.log(`Total: ${data.brokers.length}`);
    
    // Show statistics by region
    const stats = await prisma.dataBroker.groupBy({
      by: ['region'],
      _count: true
    });
    
    console.log('\nBrokers by region:');
    stats.forEach(stat => {
      console.log(`  ${stat.region}: ${stat._count}`);
    });
    
    // Show statistics by template type
    const templateStats = await prisma.dataBroker.groupBy({
      by: ['templateType'],
      _count: true
    });
    
    console.log('\nBrokers by template type:');
    templateStats.forEach(stat => {
      console.log(`  ${stat.templateType}: ${stat._count}`);
    });
    
  } catch (error) {
    console.error('Error importing additional brokers:', error);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

importAdditionalBrokers();
