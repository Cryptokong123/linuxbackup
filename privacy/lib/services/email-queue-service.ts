import { prisma } from '@/lib/prisma';
import { emailService } from './email-service';
import { templateService } from './template-service';
import { encryptionService } from './encryption-service';
import type { ProfileData } from './profile-completeness-service';

/**
 * EmailQueueService - Process pending removal requests and send emails
 * 
 * This service:
 * 1. Finds pending removal records
 * 2. Generates personalized emails
 * 3. Sends emails to brokers
 * 4. Updates record status
 */
export class EmailQueueService {
  /**
   * Process a batch of pending removal requests
   * @param batchSize - Number of emails to process in one batch
   * @param delayMs - Delay between emails (rate limiting)
   */
  async processPendingRemovals(
    batchSize: number = 10,
    delayMs: number = 2000
  ): Promise<{
    processed: number;
    sent: number;
    failed: number;
  }> {
    // Get pending removal records
    const pendingRemovals = await prisma.brokerRemovalRecord.findMany({
      where: {
        status: 'pending',
      },
      include: {
        broker: true,
        user: true,
      },
      take: batchSize,
      orderBy: {
        createdAt: 'asc',
      },
    });

    if (pendingRemovals.length === 0) {
      console.log('No pending removals to process');
      return { processed: 0, sent: 0, failed: 0 };
    }

    console.log(`Processing ${pendingRemovals.length} pending removal requests`);

    let sent = 0;
    let failed = 0;

    for (const removal of pendingRemovals) {
      try {
        // Get user profile
        const profile = await prisma.privacyProfile.findFirst({
          where: { userId: removal.userId },
        });

        if (!profile) {
          console.error(`Profile not found for user ${removal.userId}`);
          await this.markAsFailed(removal.id, 'Profile not found');
          failed++;
          continue;
        }

        // Decrypt profile data (use clerkUserId for decryption key)
        const profileData = encryptionService.decryptObject<ProfileData>(
          profile.encryptedData,
          removal.user.clerkUserId
        );

        // Generate email content
        const fullName = `${profileData.firstName} ${profileData.lastName}`.trim();
        const subject = templateService.getSubject(removal.broker.templateType, fullName);
        const body = templateService.generateEmail(removal.broker.templateType, {
          BrokerName: removal.broker.name,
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
        });

        // Send email
        const result = await emailService.sendRemovalRequest(
          removal.broker.contactEmail,
          subject,
          body,
          profileData.email // Reply-to user's email
        );

        if (result.success) {
          // Update status to sent
          await prisma.brokerRemovalRecord.update({
            where: { id: removal.id },
            data: {
              status: 'sent',
              requestSentAt: new Date(),
            },
          });
          
          // Store sent email for tracking
          const { emailMonitorService } = await import('./email-monitor-service');
          await emailMonitorService.storeSentEmail(removal.userId, removal.id, {
            messageId: result.messageId || `sent-${removal.id}-${Date.now()}`,
            to: removal.broker.contactEmail,
            subject,
            body,
          });
          
          sent++;
          console.log(`✓ Sent removal request to ${removal.broker.name}`);
        } else {
          // Mark as failed
          await this.markAsFailed(removal.id, result.error || 'Unknown error');
          failed++;
          console.error(`✗ Failed to send to ${removal.broker.name}: ${result.error}`);
        }

        // Rate limiting delay
        if (delayMs > 0) {
          await new Promise(resolve => setTimeout(resolve, delayMs));
        }
      } catch (error) {
        console.error(`Error processing removal ${removal.id}:`, error);
        await this.markAsFailed(
          removal.id,
          error instanceof Error ? error.message : 'Unknown error'
        );
        failed++;
      }
    }

    console.log(`Batch complete: ${sent} sent, ${failed} failed`);

    return {
      processed: pendingRemovals.length,
      sent,
      failed,
    };
  }

  /**
   * Mark a removal record as failed
   */
  private async markAsFailed(removalId: string, errorMessage: string) {
    await prisma.brokerRemovalRecord.update({
      where: { id: removalId },
      data: {
        status: 'failed',
        responseBody: `Failed to send: ${errorMessage}`,
      },
    });
  }

  /**
   * Process all pending removals for a specific user
   */
  async processUserRemovals(userId: string): Promise<{
    processed: number;
    sent: number;
    failed: number;
  }> {
    const pendingRemovals = await prisma.brokerRemovalRecord.findMany({
      where: {
        userId,
        status: 'pending',
      },
      include: {
        broker: true,
        user: true,
      },
    });

    if (pendingRemovals.length === 0) {
      return { processed: 0, sent: 0, failed: 0 };
    }

    // Get user profile once
    const profile = await prisma.privacyProfile.findFirst({
      where: { userId },
    });

    if (!profile) {
      throw new Error('Profile not found');
    }

    // Use clerkUserId for decryption
    const clerkUserId = pendingRemovals[0].user.clerkUserId;
    const profileData = encryptionService.decryptObject<ProfileData>(
      profile.encryptedData,
      clerkUserId
    );

    let sent = 0;
    let failed = 0;

    for (const removal of pendingRemovals) {
      try {
        const fullName = `${profileData.firstName} ${profileData.lastName}`.trim();
        const subject = templateService.getSubject(removal.broker.templateType, fullName);
        const body = templateService.generateEmail(removal.broker.templateType, {
          BrokerName: removal.broker.name,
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
        });

        const result = await emailService.sendRemovalRequest(
          removal.broker.contactEmail,
          subject,
          body,
          profileData.email
        );

        if (result.success) {
          await prisma.brokerRemovalRecord.update({
            where: { id: removal.id },
            data: {
              status: 'sent',
              requestSentAt: new Date(),
            },
          });
          sent++;
        } else {
          await this.markAsFailed(removal.id, result.error || 'Unknown error');
          failed++;
        }

        // Rate limiting
        await new Promise(resolve => setTimeout(resolve, 2000));
      } catch (error) {
        await this.markAsFailed(
          removal.id,
          error instanceof Error ? error.message : 'Unknown error'
        );
        failed++;
      }
    }

    return {
      processed: pendingRemovals.length,
      sent,
      failed,
    };
  }
}

// Singleton instance
export const emailQueueService = new EmailQueueService();
