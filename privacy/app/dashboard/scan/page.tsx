import { auth } from '@clerk/nextjs/server';
import { redirect } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import { ScanInterface } from '@/components/scan/ScanInterface';

export default async function ScanPage() {
  const { userId: clerkUserId } = await auth();
  
  if (!clerkUserId) {
    redirect('/sign-in');
  }

  // Get user from database
  const user = await prisma.user.findUnique({
    where: { clerkUserId },
    select: {
      id: true,
      subscriptionTier: true,
    },
  });

  if (!user) {
    redirect('/sign-in');
  }

  // Check if user has a profile
  const profile = await prisma.privacyProfile.findFirst({
    where: { userId: user.id },
  });

  if (!profile) {
    redirect('/dashboard/profile');
  }

  // Get broker counts by region
  const [totalBrokers, usBrokers, ukBrokers, euBrokers] = await Promise.all([
    prisma.dataBroker.count(),
    prisma.dataBroker.count({ where: { region: 'US' } }),
    prisma.dataBroker.count({ where: { region: 'UK' } }),
    prisma.dataBroker.count({ where: { region: 'EU' } }),
  ]);

  // Get existing removal records
  const existingRemovals = await prisma.brokerRemovalRecord.count({
    where: { userId: user.id },
  });

  const limits = {
    FREE: 10,
    BASIC: 100,
    PRIORITY: 999999,
  };

  const remainingRemovals = limits[user.subscriptionTier || 'FREE'] - existingRemovals;

  return (
    <div className="min-h-screen bg-[#404040] p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-white mb-2">Start Privacy Scan</h1>
          <p className="text-gray-300">
            Send removal requests to data brokers automatically
          </p>
        </div>

        {/* Main Content */}
        <ScanInterface
          brokerCounts={{
            total: totalBrokers,
            us: usBrokers,
            uk: ukBrokers,
            eu: euBrokers,
          }}
          existingRemovals={existingRemovals}
          remainingRemovals={remainingRemovals}
          subscriptionTier={user.subscriptionTier || 'FREE'}
        />
      </div>
    </div>
  );
}
