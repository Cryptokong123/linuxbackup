import { auth } from '@clerk/nextjs/server';
import { redirect } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import { RemovalsList } from '@/components/removals/RemovalsList';

export default async function RemovalsPage() {
  const { userId: clerkUserId } = await auth();
  
  if (!clerkUserId) {
    redirect('/sign-in');
  }

  // Get user from database
  const user = await prisma.user.findUnique({
    where: { clerkUserId },
    select: { id: true },
  });

  if (!user) {
    redirect('/sign-in');
  }

  const removals = await prisma.brokerRemovalRecord.findMany({
    where: { userId: user.id },
    include: {
      DataBroker: true,
    },
    orderBy: { createdAt: 'desc' },
  });

  // Transform the data to match the component interface
  const transformedRemovals = removals.map(removal => ({
    ...removal,
    broker: removal.DataBroker,
  }));

  return (
    <div className="min-h-screen bg-[#404040] p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-white mb-2">Removal Requests</h1>
          <p className="text-gray-300">Track and manage your data removal requests</p>
        </div>
        
        {/* Main Content */}
        <RemovalsList removals={transformedRemovals} />
      </div>
    </div>
  );
}
