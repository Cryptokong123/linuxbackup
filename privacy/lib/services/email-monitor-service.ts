import { prisma } from '@/lib/prisma';
import { emailParserService } from './email-parser-service';
import { EmailDirection } from '@prisma/client';

/**
 * EmailMonitorService - Monitor and process broker response emails
 * 
 * This service handles:
 * 1. Storing received emails
 * 2. Matching emails to removal records
 * 3. Parsing email content
 * 4. Updating removal status
 * 5. Creating action items
 */

export interface IncomingEmail {
  messageId: string;
  inReplyTo?: string;
  references?: string;
  subject: string;
  from: string;
  fromName?: string;
  to: string;
  receivedAt: Date;
  bodyText: string;
  bodyHtml?: string;
}

export class EmailMonitorService {
  /**
   * Process an incoming email (broker response)
   */
  async processIncomingEmail(
    userId: string,
    email: IncomingEmail
  ): Promise<{
    success: boolean;
    emailId?: string;
    matched?: boolean;
    removalRecordId?: string;
  }> {
    try {
      // Extract broker domain from sender
      const brokerDomain = emailParserService.extractBrokerDomain(email.from);
      
      // Try to match to a removal record
      const removalRecord = await this.matchToRemovalRecord(
        userId,
        brokerDomain,
        email.subject,
        email.inReplyTo
      );
      
      // Parse email content
      const parsed = emailParserService.parseResponse(
        email.bodyText,
        email.subject
      );
      
      // Store email message
      const emailMessage = await prisma.emailMessage.create({
        data: {
          userId,
          removalRecordId: removalRecord?.id,
          brokerId: removalRecord?.brokerId,
          messageId: email.messageId,
          inReplyTo: email.inReplyTo,
          references: email.references,
          subject: email.subject,
          fromAddress: email.from,
          fromName: email.fromName,
          toAddress: email.to,
          receivedAt: email.receivedAt,
          bodyText: email.bodyText,
          bodyHtml: email.bodyHtml,
          direction: EmailDirection.received,
          responseCategory: parsed.category,
          extractedActions: parsed.actions,
          isProcessed: true,
        },
      });
      
      // Update removal record if matched
      if (removalRecord) {
        await this.updateRemovalRecord(removalRecord.id, parsed.category);
        
        // Create action items if needed
        if (parsed.actions.length > 0) {
          await this.createActionItems(userId, removalRecord.id, parsed.actions);
        }
      }
      
      return {
        success: true,
        emailId: emailMessage.id,
        matched: !!removalRecord,
        removalRecordId: removalRecord?.id,
      };
    } catch (error) {
      console.error('Error processing incoming email:', error);
      return { success: false };
    }
  }
  
  /**
   * Match email to a removal record
   * Uses fuzzy matching on broker domain and subject
   */
  private async matchToRemovalRecord(
    userId: string,
    brokerDomain: string,
    subject: string,
    inReplyTo?: string
  ) {
    // First, try to match by In-Reply-To header
    if (inReplyTo) {
      const byReplyTo = await prisma.brokerRemovalRecord.findFirst({
        where: {
          userId,
          requestEmailId: inReplyTo,
        },
        include: {
          broker: true,
        },
      });
      
      if (byReplyTo) {
        return byReplyTo;
      }
    }
    
    // Find brokers matching the domain
    const brokers = await prisma.dataBroker.findMany({
      where: {
        OR: [
          { contactEmail: { contains: brokerDomain, mode: 'insensitive' } },
          { name: { contains: brokerDomain.split('.')[0], mode: 'insensitive' } },
        ],
      },
    });
    
    if (brokers.length === 0) {
      return null;
    }
    
    // Find removal record for this user and any of these brokers
    const removalRecord = await prisma.brokerRemovalRecord.findFirst({
      where: {
        userId,
        brokerId: { in: brokers.map(b => b.id) },
        status: { in: ['sent', 'pending', 'needs_action'] },
      },
      include: {
        broker: true,
      },
      orderBy: {
        requestSentAt: 'desc',
      },
    });
    
    return removalRecord;
  }
  
  /**
   * Update removal record based on email response
   */
  private async updateRemovalRecord(
    removalRecordId: string,
    category: string
  ) {
    const statusMap: Record<string, string> = {
      auto_removed: 'completed',
      no_data_found: 'completed',
      confirmation_link: 'needs_action',
      requires_form: 'needs_action',
      requires_id: 'needs_action',
      rejected: 'rejected',
      needs_action: 'needs_action',
    };
    
    const newStatus = statusMap[category] || 'needs_action';
    
    await prisma.brokerRemovalRecord.update({
      where: { id: removalRecordId },
      data: {
        status: newStatus as any,
        responseReceivedAt: new Date(),
        responseCategory: category as any,
        lastResponseAt: new Date(),
        responseCount: { increment: 1 },
      },
    });
  }
  
  /**
   * Create action items from parsed email
   */
  private async createActionItems(
    userId: string,
    removalRecordId: string,
    actions: Array<{
      type: string;
      description: string;
      url?: string;
    }>
  ) {
    for (const action of actions) {
      // Map action types
      const actionTypeMap: Record<string, string> = {
        confirmation_link: 'confirmation_link',
        web_form: 'web_form',
        id_verification: 'id_verification',
        manual_action: 'confirmation_link', // Default to confirmation_link
      };
      
      const actionType = actionTypeMap[action.type] || 'confirmation_link';
      
      // Check if action already exists
      const existing = await prisma.userAction.findFirst({
        where: {
          userId,
          removalRecordId,
          type: actionType as any,
          completed: false,
        },
      });
      
      if (!existing) {
        await prisma.userAction.create({
          data: {
            userId,
            removalRecordId,
            type: actionType as any,
            description: action.description,
            url: action.url,
            priority: action.type === 'id_verification' ? 'high' : 'medium',
          },
        });
      }
    }
  }
  
  /**
   * Store a sent email (for tracking)
   */
  async storeSentEmail(
    userId: string,
    removalRecordId: string,
    email: {
      messageId: string;
      to: string;
      subject: string;
      body: string;
    }
  ) {
    await prisma.emailMessage.create({
      data: {
        userId,
        removalRecordId,
        messageId: email.messageId,
        subject: email.subject,
        fromAddress: process.env.SMTP_FROM_EMAIL || '',
        toAddress: email.to,
        receivedAt: new Date(),
        bodyText: email.body,
        direction: EmailDirection.sent,
        isProcessed: true,
      },
    });
    
    // Update removal record with email ID
    await prisma.brokerRemovalRecord.update({
      where: { id: removalRecordId },
      data: {
        requestEmailId: email.messageId,
        requestSentFrom: process.env.SMTP_FROM_EMAIL,
      },
    });
  }
  
  /**
   * Get email thread for a removal record
   */
  async getEmailThread(removalRecordId: string) {
    return await prisma.emailMessage.findMany({
      where: { removalRecordId },
      orderBy: { receivedAt: 'asc' },
    });
  }
  
  /**
   * Get inbox for user
   */
  async getInbox(
    userId: string,
    options: {
      unreadOnly?: boolean;
      limit?: number;
      offset?: number;
    } = {}
  ) {
    const where: any = {
      userId,
      direction: EmailDirection.received,
    };
    
    if (options.unreadOnly) {
      where.isRead = false;
    }
    
    return await prisma.emailMessage.findMany({
      where,
      include: {
        removalRecord: {
          include: {
            broker: true,
          },
        },
      },
      orderBy: { receivedAt: 'desc' },
      take: options.limit || 50,
      skip: options.offset || 0,
    });
  }
  
  /**
   * Mark email as read
   */
  async markAsRead(emailId: string, userId: string) {
    await prisma.emailMessage.updateMany({
      where: {
        id: emailId,
        userId,
      },
      data: {
        isRead: true,
      },
    });
  }
}

// Singleton instance
export const emailMonitorService = new EmailMonitorService();
