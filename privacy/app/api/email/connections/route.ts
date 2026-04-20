import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import { prisma } from '@/lib/prisma';
import { emailConnectionManager } from '@/lib/services/email-connection-manager';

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

    const connections = await emailConnectionManager.getUserConnections(user.id);

    return NextResponse.json({ connections });
  } catch (error) {
    console.error('Error fetching email connections:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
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

    const { type, email, password, imapHost, imapPort, smtpHost, smtpPort } = await request.json();

    if (type === 'imap') {
      if (!email || !password || !imapHost || !smtpHost) {
        return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
      }

      await emailConnectionManager.saveIMAPConnection(user.id, email, {
        imapHost,
        imapPort: imapPort || 993,
        smtpHost,
        smtpPort: smtpPort || 587,
        password,
      });

      return NextResponse.json({ success: true });
    }

    return NextResponse.json({ error: 'Invalid connection type' }, { status: 400 });
  } catch (error) {
    console.error('Error creating email connection:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}