import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { emailMonitorService } from '@/lib/services/email-monitor-service';

/**
 * POST /api/email/forward
 * Webhook endpoint to receive forwarded emails from users
 * 
 * Expected format (from email forwarding services like Zapier, IFTTT, etc.):
 * {
 *   "to": "user-{userId}@redactr.com",
 *   "from": "broker@example.com",
 *   "subject": "Re: Data Removal Request",
 *   "body": "Your request has been processed...",
 *   "messageId": "unique-message-id",
 *   "receivedAt": "2024-01-01T12:00:00Z"
 * }
 */
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { to, from, subject, body: emailBody, messageId, receivedAt } = body;

    if (!to || !from || !subject || !emailBody) {
      return NextResponse.json(
        { error: 'Missing required email fields' },
        { status: 400 }
      );
    }

    // Extract user ID from forwarding email
    // Format: user-{userId}@redactr.com
    const forwardingEmailMatch = to.match(/user-([^@]+)@/);
    if (!forwardingEmailMatch) {
      return NextResponse.json(
        { error: 'Invalid forwarding email format' },
        { status: 400 }
      );
    }

    const clerkUserId = forwardingEmailMatch[1];

    // Find user in database
    const user = await prisma.user.findUnique({
      where: { clerkUserId },
      select: { id: true },
    });

    if (!user) {
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      );
    }

    // Process the incoming email
    const result = await emailMonitorService.processIncomingEmail(user.id, {
      messageId: messageId || `forwarded-${Date.now()}`,
      subject,
      from,
      fromName: from.split('@')[0], // Extract name from email
      to,
      receivedAt: receivedAt ? new Date(receivedAt) : new Date(),
      bodyText: emailBody,
    });

    return NextResponse.json({
      success: true,
      processed: result.success,
      matched: result.matched,
      removalRecordId: result.removalRecordId,
    });
  } catch (error) {
    console.error('Error processing forwarded email:', error);
    return NextResponse.json(
      { error: 'Failed to process email' },
      { status: 500 }
    );
  }
}

/**
 * GET /api/email/forward
 * Get user's forwarding email address
 */
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('userId');

    if (!userId) {
      return NextResponse.json(
        { error: 'User ID required' },
        { status: 400 }
      );
    }

    // Generate forwarding email
    const forwardingEmail = `user-${userId}@redactr.com`;

    return NextResponse.json({
      forwardingEmail,
      instructions: [
        'Set up email forwarding in your email client',
        'Forward emails from data brokers to this address',
        'We will automatically parse and categorize responses',
        'Check your dashboard for updates on removal requests',
      ],
    });
  } catch (error) {
    console.error('Error generating forwarding email:', error);
    return NextResponse.json(
      { error: 'Failed to generate forwarding email' },
      { status: 500 }
    );
  }
}