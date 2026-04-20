import { auth } from '@clerk/nextjs/server';
import { NextResponse } from 'next/server';
import { emailQueueService } from '@/lib/services/email-queue-service';

/**
 * POST /api/removals/send
 * Trigger email sending for pending removal requests
 * 
 * This can be called:
 * 1. Immediately after scan (send user's pending requests)
 * 2. By a cron job (process all pending requests)
 * 3. Manually by user (retry failed requests)
 */
export async function POST(request: Request) {
  try {
    const { userId: clerkUserId } = await auth();
    
    if (!clerkUserId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Get user from database
    const { prisma } = await import('@/lib/prisma');
    const user = await prisma.user.findUnique({
      where: { clerkUserId },
      select: { id: true },
    });

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    // Process all pending removals for this user
    const result = await emailQueueService.processUserRemovals(user.id);

    return NextResponse.json({
      success: true,
      ...result,
      message: `Sent ${result.sent} removal requests, ${result.failed} failed`,
    });
  } catch (error) {
    console.error('Error sending removal requests:', error);
    return NextResponse.json(
      { error: 'Failed to send removal requests' },
      { status: 500 }
    );
  }
}
