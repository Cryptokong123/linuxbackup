import { auth } from '@clerk/nextjs/server';
import { NextResponse } from 'next/server';
import { emailService } from '@/lib/services/email-service';

/**
 * POST /api/email/test
 * Send a test email to verify SMTP configuration
 */
export async function POST(request: Request) {
  try {
    const { userId } = await auth();
    
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { email } = body;

    if (!email) {
      return NextResponse.json(
        { error: 'Email address required' },
        { status: 400 }
      );
    }

    // Verify connection first
    const isConnected = await emailService.verifyConnection();
    
    if (!isConnected) {
      return NextResponse.json(
        { error: 'SMTP connection failed. Check your email configuration.' },
        { status: 500 }
      );
    }

    // Send test email
    const result = await emailService.sendTestEmail(email);

    if (result.success) {
      return NextResponse.json({
        success: true,
        message: `Test email sent to ${email}`,
      });
    } else {
      return NextResponse.json(
        { error: result.error || 'Failed to send test email' },
        { status: 500 }
      );
    }
  } catch (error) {
    console.error('Error sending test email:', error);
    return NextResponse.json(
      { error: 'Failed to send test email' },
      { status: 500 }
    );
  }
}

/**
 * GET /api/email/test
 * Check SMTP connection status
 */
export async function GET() {
  try {
    const { userId } = await auth();
    
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const isConnected = await emailService.verifyConnection();

    return NextResponse.json({
      connected: isConnected,
      configured: !!(process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASSWORD),
    });
  } catch (error) {
    console.error('Error checking email connection:', error);
    return NextResponse.json(
      { error: 'Failed to check email connection' },
      { status: 500 }
    );
  }
}
