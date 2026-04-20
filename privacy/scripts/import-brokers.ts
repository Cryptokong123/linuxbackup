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
  // For global brokers, we'll use US as default but with GENERIC template
  return Region.US;
}

function determineTemplateType(region: string, brokerName: string): TemplateType {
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

async function importBrokers() {
  try {
    console.log('Reading brokers.yaml file...');
    const yamlContent = readFileSync('./eraser-fork/data/brokers.yaml', 'utf8');
    const data = parse(yamlContent) as BrokersData;

    console.log(`Found ${data.brokers.length} brokers to import`);

    let imported = 0;
    let skipped = 0;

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
            templateType: determineTemplateType(broker.region, broker.name),
            eraserSourceId: broker.id
          }
        });

        console.log(`Imported ${broker.name}`);
        imported++;
      } catch (error) {
        console.error(`Error importing ${broker.name}:`, error);
      }
    }

    console.log(`\nImport complete!`);
    console.log(`Imported: ${imported}`);
    console.log(`Skipped: ${skipped}`);
    console.log(`Total: ${data.brokers.length}`);
  } catch (error) {
    console.error('Error importing brokers:', error);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

importBrokers();
