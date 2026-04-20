import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import { prisma } from '@/lib/prisma';
import { emailConnectionManager } from '@/lib/services/email-connection-manager';

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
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

    await emailConnectionManager.disconnectEmail(user.id, params.id);

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error disconnecting email:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}