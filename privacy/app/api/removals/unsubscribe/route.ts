import { auth } from '@clerk/nextjs/server';
import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

/**
 * POST /api/removals/unsubscribe
 * Manually unsubscribe from a specific broker
 */
export async function POST(request: Request) {
  try {
    const { userId: clerkUserId } = await auth();
    
    if (!clerkUserId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Get user from database
    const user = await prisma.user.findUnique({
      where: { clerkUserId },
      select: { id: true },
    });

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    const body = await request.json();
    const { brokerId, action } = body;

    if (!brokerId || !action) {
      return NextResponse.json(
        { error: 'Broker ID and action are required' },
        { status: 400 }
      );
    }

    if (action === 'unsubscribe') {
      // Create or update removal record to mark as unsubscribed
      const existingRecord = await prisma.brokerRemovalRecord.findFirst({
        where: {
          userId: user.id,
          brokerId,
        },
      });

      if (existingRecord) {
        // Update existing record
        await prisma.brokerRemovalRecord.update({
          where: { id: existingRecord.id },
          data: {
            unsubscribedAt: new Date(),
            status: 'completed', // Mark as completed since user manually unsubscribed
          },
        });
      } else {
        // Create new record marked as unsubscribed
        await prisma.brokerRemovalRecord.create({
          data: {
            userId: user.id,
            brokerId,
            status: 'completed',
            unsubscribedAt: new Date(),
            emailContentHash: 'manual-unsubscribe',
            scanNumber: 0, // 0 indicates manual action
          },
        });
      }

      return NextResponse.json({
        success: true,
        message: 'Successfully unsubscribed from broker',
      });
    } else if (action === 'resubscribe') {
      // Remove unsubscribe status
      await prisma.brokerRemovalRecord.updateMany({
        where: {
          userId: user.id,
          brokerId,
          unsubscribedAt: { not: null },
        },
        data: {
          unsubscribedAt: null,
          status: 'pending', // Reset to pending for future scans
        },
      });

      return NextResponse.json({
        success: true,
        message: 'Successfully resubscribed to broker',
      });
    } else {
      return NextResponse.json(
        { error: 'Invalid action. Use "unsubscribe" or "resubscribe"' },
        { status: 400 }
      );
    }
  } catch (error) {
    console.error('Error updating subscription:', error);
    return NextResponse.json(
      { error: 'Failed to update subscription' },
      { status: 500 }
    );
  }
}

/**
 * GET /api/removals/unsubscribe
 * Get user's unsubscribe status for all brokers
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
      select: { id: true },
    });

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    // Get all unsubscribed brokers for this user
    const unsubscribedRecords = await prisma.brokerRemovalRecord.findMany({
      where: {
        userId: user.id,
        unsubscribedAt: { not: null },
      },
      include: {
        broker: {
          select: {
            id: true,
            name: true,
            category: true,
          },
        },
      },
    });

    const unsubscribedBrokers = unsubscribedRecords.map(record => ({
      brokerId: record.brokerId,
      brokerName: record.broker.name,
      brokerCategory: record.broker.category,
      unsubscribedAt: record.unsubscribedAt,
    }));

    return NextResponse.json({
      unsubscribedBrokers,
      count: unsubscribedBrokers.length,
    });
  } catch (error) {
    console.error('Error fetching unsubscribe status:', error);
    return NextResponse.json(
      { error: 'Failed to fetch unsubscribe status' },
      { status: 500 }
    );
  }
}