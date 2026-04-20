import { eraserAdapter } from '../lib/services/eraser-adapter';
import { Region } from '@prisma/client';

async function testEraserIntegration() {
  console.log('Testing Eraser Integration...\n');

  try {
    // Test 1: Get broker statistics
    console.log('Test 1: Getting broker statistics...');
    const stats = await eraserAdapter.getBrokerStats();
    console.log(`Total brokers: ${stats.total}`);
    console.log('By region:', stats.byRegion);
    console.log('Sample categories:', Object.keys(stats.byCategory).slice(0, 5));
    console.log('✓ Test 1 passed\n');

    // Test 2: Get brokers by region
    console.log('Test 2: Getting US brokers...');
    const usBrokers = await eraserAdapter.getBrokersByRegion(Region.US);
    console.log(`Found ${usBrokers.length} US brokers`);
    console.log('Sample:', usBrokers.slice(0, 3).map(b => b.name));
    console.log('✓ Test 2 passed\n');

    // Test 3: Get brokers by category
    console.log('Test 3: Getting people-search brokers...');
    const peopleSearchBrokers = await eraserAdapter.getBrokersByCategory('people-search');
    console.log(`Found ${peopleSearchBrokers.length} people-search brokers`);
    console.log('Sample:', peopleSearchBrokers.slice(0, 3).map(b => b.name));
    console.log('✓ Test 3 passed\n');

    // Test 4: Generate removal email
    console.log('Test 4: Generating removal email...');
    const testBroker = usBrokers[0];
    const testProfile = {
      fullName: 'John Doe',
      email: 'john.doe@example.com',
      address: '123 Main St',
      city: 'San Francisco',
      state: 'CA',
      zipCode: '94102',
      phone: '+1-555-123-4567',
      dateOfBirth: '1990-01-15'
    };

    const email = eraserAdapter.generateRemovalEmail(testBroker, testProfile);
    console.log('Subject:', email.subject);
    console.log('Body preview:', email.body.substring(0, 200) + '...');
    console.log('✓ Test 4 passed\n');

    console.log('All tests passed! ✓');
  } catch (error) {
    console.error('Test failed:', error);
    process.exit(1);
  }
}

testEraserIntegration();
