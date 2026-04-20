import { auth } from '@clerk/nextjs/server';
import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

/**
 * GET /api/dashboard/stats
 * Get dashboard statistics for the authenticated user
 */
export async function GET() {
  try {
    const { userId: clerkUserId } = await auth();
    
    if (!clerkUserId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Get user from database
    const user = await prisma.user.findUnique({
      where: { clerkUserId },
      select: {
        id: true,
        subscriptionTier: true,
        subscriptionStatus: true,
      },
    });

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    // Get profile
    const profile = await prisma.privacyProfile.findFirst({
      where: { userId: user.id },
    });

    // Get removal statistics
    const [
      totalRemovals,
      sentRemovals,
      completedRemovals,
      pendingRemovals,
      needsActionRemovals,
      failedRemovals,
    ] = await Promise.all([
      prisma.brokerRemovalRecord.count({ where: { userId: user.id } }),
      prisma.brokerRemovalRecord.count({ where: { userId: user.id, status: 'sent' } }),
      prisma.brokerRemovalRecord.count({ where: { userId: user.id, status: 'completed' } }),
      prisma.brokerRemovalRecord.count({ where: { userId: user.id, status: 'pending' } }),
      prisma.brokerRemovalRecord.count({ where: { userId: user.id, status: 'needs_action' } }),
      prisma.brokerRemovalRecord.count({ where: { userId: user.id, status: 'failed' } }),
    ]);

    // Get broker counts by region
    const [totalBrokers, usBrokers, ukBrokers, euBrokers] = await Promise.all([
      prisma.dataBroker.count(),
      prisma.dataBroker.count({ where: { region: 'US' } }),
      prisma.dataBroker.count({ where: { region: 'UK' } }),
      prisma.dataBroker.count({ where: { region: 'EU' } }),
    ]);

    return NextResponse.json({
      profile: {
        exists: !!profile,
        completenessScore: profile?.completenessScore || 0,
        lastUpdated: profile?.updatedAt || null,
      },
      removals: {
        total: totalRemovals,
        sent: sentRemovals,
        completed: completedRemovals,
        pending: pendingRemovals,
        needsAction: needsActionRemovals,
        failed: failedRemovals,
        inProgress: sentRemovals + pendingRemovals,
      },
      brokers: {
        total: totalBrokers,
        byRegion: {
          US: usBrokers,
          UK: ukBrokers,
          EU: euBrokers,
        },
      },
      subscription: {
        tier: user.subscriptionTier || 'FREE',
        status: user.subscriptionStatus || 'active',
        removalsUsed: totalRemovals,
        removalsLimit: user.subscriptionTier === 'FREE' ? 10 : user.subscriptionTier === 'BASIC' ? 100 : 999999,
      },
    });
  } catch (error) {
    console.error('Error fetching dashboard stats:', error);
    return NextResponse.json(
      { error: 'Failed to fetch dashboard stats' },
      { status: 500 }
    );
  }
}
