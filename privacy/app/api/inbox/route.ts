import { auth } from '@clerk/nextjs/server';
import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { emailMonitorService } from '@/lib/services/email-monitor-service';

/**
 * GET /api/inbox
 * Get user's inbox (broker response emails)
 */
export async function GET(request: Request) {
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

    const { searchParams } = new URL(request.url);
    const unreadOnly = searchParams.get('unread') === 'true';
    const limit = parseInt(searchParams.get('limit') || '50');
    const offset = parseInt(searchParams.get('offset') || '0');

    const emails = await emailMonitorService.getInbox(user.id, {
      unreadOnly,
      limit,
      offset,
    });

    // Format response
    const formatted = emails.map(email => ({
      id: email.id,
      subject: email.subject,
      fromAddress: email.fromAddress,
      fromName: email.fromName,
      receivedAt: email.receivedAt,
      isRead: email.isRead,
      brokerName: email.removalRecord?.broker?.name,
      removalRecordId: email.removalRecordId,
      responseCategory: email.responseCategory,
      preview: email.bodyText.substring(0, 200),
      hasActions: email.extractedActions && (email.extractedActions as any[]).length > 0,
    }));

    return NextResponse.json({
      emails: formatted,
      pagination: {
        limit,
        offset,
        total: formatted.length,
      },
    });
  } catch (error) {
    console.error('Error fetching inbox:', error);
    return NextResponse.json(
      { error: 'Failed to fetch inbox' },
      { status: 500 }
    );
  }
}

/**
 * POST /api/inbox
 * Manually add an email to inbox (for testing or email forwarding)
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
    const { email }: { email: any } = body;

    if (!email || !email.messageId || !email.from || !email.subject) {
      return NextResponse.json(
        { error: 'Invalid email data' },
        { status: 400 }
      );
    }

    const result = await emailMonitorService.processIncomingEmail(user.id, {
      messageId: email.messageId,
      inReplyTo: email.inReplyTo,
      references: email.references,
      subject: email.subject,
      from: email.from,
      fromName: email.fromName,
      to: email.to || '',
      receivedAt: email.receivedAt ? new Date(email.receivedAt) : new Date(),
      bodyText: email.bodyText || email.body || '',
      bodyHtml: email.bodyHtml,
    });

    return NextResponse.json(result);
  } catch (error) {
    console.error('Error processing email:', error);
    return NextResponse.json(
      { error: 'Failed to process email' },
      { status: 500 }
    );
  }
}
