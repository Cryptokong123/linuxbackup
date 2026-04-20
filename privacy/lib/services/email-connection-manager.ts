import { prisma } from '@/lib/prisma';
import { encryptionService } from './encryption-service';
import { GoogleEmailProvider } from './email-providers/google-provider';
import { MicrosoftEmailProvider } from './email-providers/microsoft-provider';
import { IMAPEmailProvider } from './email-providers/imap-provider';
import { EmailProvider, EmailConnectionConfig, OAuthTokens } from './email-providers/types';

export class EmailConnectionManager {
  /**
   * Get email provider for user
   */
  async getEmailProvider(userId: string, clerkUserId: string): Promise<EmailProvider | null> {
    const connection = await prisma.emailConnection.findFirst({
      where: { userId, isActive: true },
    });

    if (!connection) {
      return null;
    }

    try {
      switch (connection.provider) {
        case 'GOOGLE':
          if (!connection.accessToken) return null;
          
          const googleTokens: OAuthTokens = {
            accessToken: encryptionService.decrypt(connection.accessToken, clerkUserId, connection.encryptionSalt || ''),
            refreshToken: connection.refreshToken ? encryptionService.decrypt(connection.refreshToken, clerkUserId, connection.encryptionSalt || '') : undefined,
            expiresAt: connection.tokenExpiresAt || undefined,
          };
          
          return new GoogleEmailProvider(googleTokens);

        case 'MICROSOFT':
          if (!connection.accessToken) return null;
          
          const msTokens: OAuthTokens = {
            accessToken: encryptionService.decrypt(connection.accessToken, clerkUserId, connection.encryptionSalt || ''),
            refreshToken: connection.refreshToken ? encryptionService.decrypt(connection.refreshToken, clerkUserId, connection.encryptionSalt || '') : undefined,
            expiresAt: connection.tokenExpiresAt || undefined,
          };
          
          return new MicrosoftEmailProvider(msTokens);

        case 'IMAP_SMTP':
          if (!connection.imapHost || !connection.smtpHost || !connection.encryptedPassword) {
            return null;
          }
          
          const password = encryptionService.decrypt(connection.encryptedPassword, clerkUserId, connection.encryptionSalt || '');
          
          return new IMAPEmailProvider(
            {
              host: connection.imapHost,
              port: connection.imapPort || 993,
              secure: true,
              username: connection.email,
              password,
            },
            {
              host: connection.smtpHost,
              port: connection.smtpPort || 587,
              secure: false,
              username: connection.email,
              password,
            }
          );

        default:
          return null;
      }
    } catch (error) {
      console.error('Error creating email provider:', error);
      return null;
    }
  }

  /**
   * Save OAuth connection
   */
  async saveOAuthConnection(
    userId: string,
    clerkUserId: string,
    provider: 'GOOGLE' | 'MICROSOFT',
    email: string,
    tokens: OAuthTokens
  ): Promise<void> {
    // Generate salt for this connection if it doesn't exist
    const existingConnection = await prisma.emailConnection.findUnique({
      where: { userId_email: { userId, email } },
      select: { encryptionSalt: true },
    });

    const salt = existingConnection?.encryptionSalt || encryptionService.generateSalt();
    
    const encryptedAccessToken = encryptionService.encrypt(tokens.accessToken, clerkUserId, salt);
    const encryptedRefreshToken = tokens.refreshToken 
      ? encryptionService.encrypt(tokens.refreshToken, clerkUserId, salt)
      : null;

    await prisma.emailConnection.upsert({
      where: {
        userId_email: { userId, email },
      },
      update: {
        provider,
        isActive: true,
        accessToken: encryptedAccessToken,
        refreshToken: encryptedRefreshToken,
        tokenExpiresAt: tokens.expiresAt,
        encryptionSalt: salt,
        updatedAt: new Date(),
      },
      create: {
        id: `conn_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        userId,
        provider,
        email,
        isActive: true,
        accessToken: encryptedAccessToken,
        refreshToken: encryptedRefreshToken,
        tokenExpiresAt: tokens.expiresAt,
        encryptionSalt: salt,
      },
    });
  }

  /**
   * Save IMAP/SMTP connection
   */
  async saveIMAPConnection(
    userId: string,
    clerkUserId: string,
    email: string,
    config: {
      imapHost: string;
      imapPort: number;
      smtpHost: string;
      smtpPort: number;
      password: string;
    }
  ): Promise<void> {
    // Generate salt for this connection if it doesn't exist
    const existingConnection = await prisma.emailConnection.findUnique({
      where: { userId_email: { userId, email } },
      select: { encryptionSalt: true },
    });

    const salt = existingConnection?.encryptionSalt || encryptionService.generateSalt();
    const encryptedPassword = encryptionService.encrypt(config.password, clerkUserId, salt);

    await prisma.emailConnection.upsert({
      where: {
        userId_email: { userId, email },
      },
      update: {
        provider: 'IMAP_SMTP',
        isActive: true,
        imapHost: config.imapHost,
        imapPort: config.imapPort,
        smtpHost: config.smtpHost,
        smtpPort: config.smtpPort,
        encryptedPassword,
        encryptionSalt: salt,
        updatedAt: new Date(),
      },
      create: {
        id: `conn_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        userId,
        provider: 'IMAP_SMTP',
        email,
        isActive: true,
        imapHost: config.imapHost,
        imapPort: config.imapPort,
        smtpHost: config.smtpHost,
        smtpPort: config.smtpPort,
        encryptedPassword,
        encryptionSalt: salt,
      },
    });
  }

  /**
   * Get user's email connections
   */
  async getUserConnections(userId: string) {
    return prisma.emailConnection.findMany({
      where: { userId },
      select: {
        id: true,
        provider: true,
        email: true,
        isActive: true,
        lastSyncAt: true,
        createdAt: true,
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  /**
   * Disconnect email account
   */
  async disconnectEmail(userId: string, connectionId: string): Promise<void> {
    await prisma.emailConnection.update({
      where: { id: connectionId, userId },
      data: { isActive: false },
    });
  }

  /**
   * Update last sync time
   */
  async updateLastSync(userId: string, email: string): Promise<void> {
    await prisma.emailConnection.updateMany({
      where: { userId, email, isActive: true },
      data: { lastSyncAt: new Date() },
    });
  }

  /**
   * Detect email provider from domain
   */
  detectProvider(email: string): 'GOOGLE' | 'MICROSOFT' | 'YAHOO' | 'IMAP_SMTP' {
    const domain = email.split('@')[1].toLowerCase();
    
    if (domain.includes('gmail.com') || domain.includes('googlemail.com')) {
      return 'GOOGLE';
    }
    
    if (domain.includes('outlook.com') || domain.includes('hotmail.com') || 
        domain.includes('live.com') || domain.includes('msn.com')) {
      return 'MICROSOFT';
    }
    
    if (domain.includes('yahoo.com') || domain.includes('ymail.com')) {
      return 'YAHOO';
    }
    
    return 'IMAP_SMTP';
  }

  /**
   * Get common IMAP/SMTP settings for known providers
   */
  getProviderSettings(email: string) {
    const domain = email.split('@')[1].toLowerCase();
    
    const settings: Record<string, any> = {
      'gmail.com': {
        imap: { host: 'imap.gmail.com', port: 993, secure: true },
        smtp: { host: 'smtp.gmail.com', port: 587, secure: false },
      },
      'outlook.com': {
        imap: { host: 'outlook.office365.com', port: 993, secure: true },
        smtp: { host: 'smtp-mail.outlook.com', port: 587, secure: false },
      },
      'hotmail.com': {
        imap: { host: 'outlook.office365.com', port: 993, secure: true },
        smtp: { host: 'smtp-mail.outlook.com', port: 587, secure: false },
      },
      'yahoo.com': {
        imap: { host: 'imap.mail.yahoo.com', port: 993, secure: true },
        smtp: { host: 'smtp.mail.yahoo.com', port: 587, secure: false },
      },
    };

    return settings[domain] || {
      imap: { host: '', port: 993, secure: true },
      smtp: { host: '', port: 587, secure: false },
    };
  }
}

export const emailConnectionManager = new EmailConnectionManager();