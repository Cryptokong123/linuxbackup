import nodemailer from 'nodemailer';
import type { Transporter } from 'nodemailer';
import { emailConnectionManager } from './email-connection-manager';

/**
 * EmailService - Send removal request emails to data brokers
 * 
 * Now supports:
 * - User's own email accounts (Gmail, Outlook, etc.) via OAuth
 * - IMAP/SMTP for other providers
 * - Fallback to configured SMTP server
 */
export class EmailService {
  private transporter: Transporter | null = null;

  constructor() {
    this.initializeTransporter();
  }

  private initializeTransporter() {
    const host = process.env.SMTP_HOST;
    const port = parseInt(process.env.SMTP_PORT || '587');
    const user = process.env.SMTP_USER;
    const password = process.env.SMTP_PASSWORD;

    if (!host || !user || !password) {
      console.warn('SMTP credentials not configured. Will use user email accounts only.');
      return;
    }

    try {
      this.transporter = nodemailer.createTransport({
        host,
        port,
        secure: port === 465, // true for 465, false for other ports
        auth: {
          user,
          pass: password,
        },
        // Connection timeout
        connectionTimeout: 10000,
        // Socket timeout
        socketTimeout: 10000,
      });

      console.log('Fallback email transporter initialized successfully');
    } catch (error) {
      console.error('Failed to initialize email transporter:', error);
    }
  }

  /**
   * Send a removal request email using user's connected email account
   */
  async sendRemovalRequest(
    userId: string,
    to: string,
    subject: string,
    body: string,
    replyTo?: string
  ): Promise<{ success: boolean; messageId?: string; error?: string }> {
    // Try to use user's connected email account first
    const userProvider = await emailConnectionManager.getEmailProvider(userId);
    
    if (userProvider) {
      try {
        const result = await userProvider.sendEmail({
          to,
          subject,
          body,
          replyTo,
        });
        
        if (result.success) {
          return result;
        }
        
        console.warn('User email provider failed, falling back to SMTP:', result.error);
      } catch (error) {
        console.warn('User email provider error, falling back to SMTP:', error);
      }
    }

    // Fallback to configured SMTP
    return this.sendViaSMTP(to, subject, body, replyTo);
  }

  /**
   * Send email via configured SMTP (fallback)
   */
  private async sendViaSMTP(
    to: string,
    subject: string,
    body: string,
    replyTo?: string
  ): Promise<{ success: boolean; messageId?: string; error?: string }> {
    if (!this.transporter) {
      return {
        success: false,
        error: 'No email service configured',
      };
    }

    try {
      const fromEmail = process.env.SMTP_FROM_EMAIL || process.env.SMTP_USER;
      const fromName = process.env.SMTP_FROM_NAME || 'Privacy Removal Request';

      const info = await this.transporter.sendMail({
        from: `"${fromName}" <${fromEmail}>`,
        to,
        replyTo: replyTo || fromEmail,
        subject,
        text: body,
        // Add headers for better deliverability
        headers: {
          'X-Priority': '3',
          'X-Mailer': 'Redactr Privacy Removal Service',
        },
      });

      console.log('Email sent via SMTP:', {
        to,
        messageId: info.messageId,
      });

      return {
        success: true,
        messageId: info.messageId,
      };
    } catch (error) {
      console.error('Failed to send email via SMTP:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  }

  /**
   * Send multiple removal requests (batch)
   * Includes rate limiting to avoid being flagged as spam
   */
  async sendBatchRemovalRequests(
    userId: string,
    emails: Array<{
      to: string;
      subject: string;
      body: string;
      replyTo?: string;
    }>,
    delayMs: number = 1000 // 1 second delay between emails
  ): Promise<Array<{ success: boolean; messageId?: string; error?: string }>> {
    const results = [];

    for (let i = 0; i < emails.length; i++) {
      const email = emails[i];
      
      // Send email
      const result = await this.sendRemovalRequest(
        userId,
        email.to,
        email.subject,
        email.body,
        email.replyTo
      );
      
      results.push(result);

      // Add delay between emails (except for last one)
      if (i < emails.length - 1) {
        await new Promise(resolve => setTimeout(resolve, delayMs));
      }
    }

    return results;
  }

  /**
   * Verify connection (checks both user provider and SMTP fallback)
   */
  async verifyConnection(userId?: string): Promise<boolean> {
    if (userId) {
      const userProvider = await emailConnectionManager.getEmailProvider(userId);
      if (userProvider) {
        const isConnected = await userProvider.testConnection();
        if (isConnected) {
          return true;
        }
      }
    }

    // Check SMTP fallback
    if (!this.transporter) {
      return false;
    }

    try {
      await this.transporter.verify();
      console.log('SMTP connection verified successfully');
      return true;
    } catch (error) {
      console.error('SMTP connection verification failed:', error);
      return false;
    }
  }

  /**
   * Send a test email
   */
  async sendTestEmail(userId: string, to: string): Promise<{ success: boolean; error?: string }> {
    const result = await this.sendRemovalRequest(
      userId,
      to,
      'Test Email from Redactr',
      'This is a test email to verify your email connection is working correctly.\n\nIf you received this, your email service is configured properly!'
    );

    return {
      success: result.success,
      error: result.error,
    };
  }
}

// Singleton instance
export const emailService = new EmailService();