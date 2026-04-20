import { prisma } from '../lib/prisma';

async function getBrokerStats() {
  const total = await prisma.dataBroker.count();
  
  const byRegion = await prisma.dataBroker.groupBy({
    by: ['region'],
    _count: true
  });
  
  const byTemplate = await prisma.dataBroker.groupBy({
    by: ['templateType'],
    _count: true
  });
  
  console.log('\n=== BROKER DATABASE STATISTICS ===\n');
  console.log(`Total Brokers: ${total}\n`);
  
  console.log('By Region:');
  byRegion.forEach(stat => {
    console.log(`  ${stat.region}: ${stat._count}`);
  });
  
  console.log('\nBy Template Type:');
  byTemplate.forEach(stat => {
    console.log(`  ${stat.templateType}: ${stat._count}`);
  });
  
  await prisma.$disconnect();
}

getBrokerStats();
