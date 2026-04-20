import { prisma } from '../lib/prisma';

async function checkBrokerCompleteness() {
  console.log('\n=== BROKER DATA COMPLETENESS CHECK ===\n');
  
  const total = await prisma.dataBroker.count();
  
  // All brokers have email (it's required in schema)
  const withEmail = total;
  
  const withOptOutUrl = await prisma.dataBroker.count({
    where: {
      removalUrl: { not: null }
    }
  });
  
  const withBoth = withOptOutUrl; // Since all have email
  
  const emailOnly = total - withOptOutUrl;
  
  console.log(`Total Brokers: ${total}`);
  console.log(`With Email: ${withEmail} (100% - required field)`);
  console.log(`With Opt-Out URL: ${withOptOutUrl} (${((withOptOutUrl/total)*100).toFixed(1)}%)`);
  console.log(`With Both Email & URL: ${withBoth} (${((withBoth/total)*100).toFixed(1)}%)`);
  console.log(`Email Only (no URL): ${emailOnly} (${((emailOnly/total)*100).toFixed(1)}%)`);
  
  // Check by region
  console.log('\n=== BY REGION ===\n');
  
  const regions = await prisma.dataBroker.groupBy({
    by: ['region'],
    _count: true
  });
  
  for (const region of regions) {
    const regionTotal = region._count;
    const regionWithUrl = await prisma.dataBroker.count({
      where: {
        region: region.region,
        removalUrl: { not: null }
      }
    });
    
    console.log(`${region.region}:`);
    console.log(`  Total: ${regionTotal}`);
    console.log(`  With Email: ${regionTotal} (100%)`);
    console.log(`  With URL: ${regionWithUrl} (${((regionWithUrl/regionTotal)*100).toFixed(1)}%)`);
    console.log(`  Email Only: ${regionTotal - regionWithUrl} (${(((regionTotal - regionWithUrl)/regionTotal)*100).toFixed(1)}%)`);
  }
  
  // Find brokers missing opt-out URLs
  console.log('\n=== BROKERS WITHOUT OPT-OUT URLs ===\n');
  
  const missingUrl = await prisma.dataBroker.findMany({
    where: {
      removalUrl: null
    },
    select: {
      name: true,
      region: true,
      category: true,
      contactEmail: true
    },
    take: 30
  });
  
  if (missingUrl.length > 0) {
    console.log(`Found ${missingUrl.length} brokers without opt-out URLs (showing first 30):`);
    missingUrl.forEach(broker => {
      console.log(`  - ${broker.name} (${broker.region}) - Email: ${broker.contactEmail}`);
    });
    console.log('\nNote: These brokers can still be contacted via email for removal requests.');
  } else {
    console.log('✓ All brokers have opt-out URLs!');
  }
  
  await prisma.$disconnect();
}

checkBrokerCompleteness();
