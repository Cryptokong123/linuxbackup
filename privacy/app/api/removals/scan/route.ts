import { auth } from '@clerk/nextjs/server';
import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { encryptionService } from '@/lib/services/encryption-service';
import { templateService } from '@/lib/services/template-service';
import type { ProfileData } from '@/lib/services/profile-completeness-service';
import crypto from 'crypto';

/**
 * POST /api/removals/scan
 * Start a removal scan for selected regions
 */
export async function POST(request: Request) {
  try {
    const { userId: clerkUserId } = await auth();
    
    if (!clerkUserId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { regions } = body as { regions: string[] };

    if (!regions || regions.length === 0) {
      return NextResponse.json(
        { error: 'No regions selected' },
        { status: 400 }
      );
    }

    // Get user from database
    const user = await prisma.user.findUnique({
      where: { clerkUserId },
    });

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    // Get user profile
    const profile = await prisma.privacyProfile.findFirst({
      where: { userId: user.id },
    });

    if (!profile) {
      return NextResponse.json(
        { error: 'Profile not found. Please create your profile first.' },
        { status: 400 }
      );
    }

    // Decrypt profile data (use clerkUserId for decryption key)
    const profileData = encryptionService.decryptObject<ProfileData>(
      profile.encryptedData,
      clerkUserId
    );

    // Get user subscription limits
    const limits = {
      FREE: 10,
      BASIC: 100,
      PRIORITY: 999999,
    };

    const limit = limits[user.subscriptionTier || 'FREE'];

    // Check existing removals
    const existingCount = await prisma.brokerRemovalRecord.count({
      where: { userId: user.id },
    });

    // Get brokers for selected regions, excluding unsubscribed ones
    const brokers = await prisma.dataBroker.findMany({
      where: {
        region: { in: regions as any[] },
        // Exclude brokers that user has unsubscribed from
        NOT: {
          BrokerRemovalRecord: {
            some: {
              userId: user.id,
              unsubscribedAt: { not: null },
            },
          },
        },
      },
    });

    // Check if within limits
    if (existingCount + brokers.length > limit) {
      return NextResponse.json(
        {
          error: `This would exceed your plan limit of ${limit} removal requests. You have ${limit - existingCount} remaining.`,
        },
        { status: 400 }
      );
    }

    // Create removal records for each broker
    const removalRecords = [];
    
    for (const broker of brokers) {
      // Check if already exists
      const existing = await prisma.brokerRemovalRecord.findFirst({
        where: {
          userId: user.id,
          brokerId: broker.id,
        },
      });

      if (existing) {
        continue; // Skip if already sent
      }

      // Generate email content
      const fullName = `${profileData.firstName} ${profileData.lastName}`.trim();
      const emailContent = templateService.generateEmail(
        broker.templateType,
        {
          BrokerName: broker.name,
          FullName: fullName,
          Email: profileData.email || '',
          Address: profileData.currentAddress?.street,
          City: profileData.currentAddress?.city,
          State: profileData.currentAddress?.state,
          ZipCode: profileData.currentAddress?.zipCode,
          DateOfBirth: profileData.dateOfBirth,
          Date: new Date().toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
          }),
        }
      );

      // Create hash of email content for deduplication
      const emailContentHash = crypto
        .createHash('sha256')
        .update(emailContent)
        .digest('hex');

      // Create removal record
      const record = await prisma.brokerRemovalRecord.create({
        data: {
          userId: user.id,
          brokerId: broker.id,
          status: 'pending',
          emailContentHash,
          scanNumber: 1,
        },
      });

      removalRecords.push(record);
    }

    // Trigger email sending in the background
    try {
      // Import dynamically to avoid circular dependencies
      const { emailQueueService } = await import('@/lib/services/email-queue-service');
      
      // Process emails asynchronously (don't wait for completion)
      emailQueueService.processUserRemovals(user.id).catch(error => {
        console.error('Background email processing error:', error);
      });
    } catch (error) {
      console.error('Failed to trigger email processing:', error);
    }

    return NextResponse.json({
      success: true,
      count: removalRecords.length,
      message: `Created ${removalRecords.length} removal requests. Emails are being sent in the background.`,
    });
  } catch (error) {
    console.error('Error starting scan:', error);
    return NextResponse.json(
      { error: 'Failed to start scan' },
      { status: 500 }
    );
  }
}
