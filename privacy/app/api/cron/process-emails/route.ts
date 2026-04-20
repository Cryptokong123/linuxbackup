import { NextResponse } from 'next/server';
import { emailQueueService } from '@/lib/services/email-queue-service';

/**
 * GET /api/cron/process-emails
 * 
 * Cron endpoint to process pending removal requests
 * Should be called periodically (e.g., every 5 minutes)
 * 
 * Protect this endpoint with:
 * 1. Vercel Cron Secret header
 * 2. Or custom CRON_SECRET environment variable
 */
export async function GET(request: Request) {
  try {
    // Verify cron secret
    const authHeader = request.headers.get('authorization');
    const cronSecret = process.env.CRON_SECRET;

    if (cronSecret && authHeader !== `Bearer ${cronSecret}`) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Process batch of pending emails
    const result = await emailQueueService.processPendingRemovals(
      10, // Process 10 emails per run
      2000 // 2 second delay between emails
    );

    return NextResponse.json({
      success: true,
      ...result,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error('Cron job error:', error);
    return NextResponse.json(
      { error: 'Failed to process emails' },
      { status: 500 }
    );
  }
}
