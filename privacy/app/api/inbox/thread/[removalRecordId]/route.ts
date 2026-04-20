import { auth } from '@clerk/nextjs/server';
import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { emailMonitorService } from '@/lib/services/email-monitor-service';

/**
 * GET /api/inbox/thread/[removalRecordId]
 * Get email thread for a specific removal record
 */
export async function GET(
  request: Request,
  { params }: { params: { removalRecordId: string } }
) {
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

    // Verify user owns this removal record
    const removalRecord = await prisma.brokerRemovalRecord.findFirst({
      where: {
        id: params.removalRecordId,
        userId: user.id,
      },
      include: {
        broker: true,
      },
    });

    if (!removalRecord) {
      return NextResponse.json(
        { error: 'Removal record not found' },
        { status: 404 }
      );
    }

    // Get email thread
    const thread = await emailMonitorService.getEmailThread(params.removalRecordId);

    return NextResponse.json({
      broker: {
        id: removalRecord.broker.id,
        name: removalRecord.broker.name,
        contactEmail: removalRecord.broker.contactEmail,
      },
      removalRecord: {
        id: removalRecord.id,
        status: removalRecord.status,
        requestSentAt: removalRecord.requestSentAt,
        responseReceivedAt: removalRecord.responseReceivedAt,
        responseCategory: removalRecord.responseCategory,
      },
      messages: thread.map(msg => ({
        id: msg.id,
        direction: msg.direction,
        subject: msg.subject,
        from: msg.fromAddress,
        fromName: msg.fromName,
        to: msg.toAddress,
        sentAt: msg.receivedAt,
        bodyText: msg.bodyText,
        bodyHtml: msg.bodyHtml,
        isRead: msg.isRead,
        responseCategory: msg.responseCategory,
        extractedActions: msg.extractedActions,
      })),
    });
  } catch (error) {
    console.error('Error fetching email thread:', error);
    return NextResponse.json(
      { error: 'Failed to fetch email thread' },
      { status: 500 }
    );
  }
}
