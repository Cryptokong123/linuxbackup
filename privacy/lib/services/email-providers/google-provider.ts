import { google } from 'googleapis';
import { EmailProvider, EmailMessage, OAuthTokens } from './types';

export class GoogleEmailProvider implements EmailProvider {
  private auth: any;
  private gmail: any;

  constructor(tokens: OAuthTokens) {
    this.auth = new google.auth.OAuth2(
      process.env.GOOGLE_CLIENT_ID,
      process.env.GOOGLE_CLIENT_SECRET,
      process.env.GOOGLE_REDIRECT_URI
    );

    this.auth.setCredentials({
      access_token: tokens.accessToken,
      refresh_token: tokens.refreshToken,
    });

    this.gmail = google.gmail({ version: 'v1', auth: this.auth });
  }

  async sendEmail(params: {
    to: string;
    subject: string;
    body: string;
    replyTo?: string;
  }): Promise<{ success: boolean; messageId?: string; error?: string }> {
    try {
      const userEmail = await this.getUserEmail();
      
      const email = [
        `From: ${userEmail}`,
        `To: ${params.to}`,
        `Subject: ${params.subject}`,
        params.replyTo ? `Reply-To: ${params.replyTo}` : '',
        'Content-Type: text/plain; charset=utf-8',
        '',
        params.body
      ].filter(Boolean).join('\n');

      const encodedEmail = Buffer.from(email).toString('base64url');

      const response = await this.gmail.users.messages.send({
        userId: 'me',
        requestBody: {
          raw: encodedEmail,
        },
      });

      return {
        success: true,
        messageId: response.data.id,
      };
    } catch (error) {
      console.error('Gmail send error:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  }

  async getEmails(since: Date): Promise<EmailMessage[]> {
    try {
      // Search for emails since the specified date
      const query = `after:${Math.floor(since.getTime() / 1000)}`;
      
      const response = await this.gmail.users.messages.list({
        userId: 'me',
        q: query,
        maxResults: 100,
      });

      if (!response.data.messages) {
        return [];
      }

      const emails: EmailMessage[] = [];

      // Get full message details for each email
      for (const message of response.data.messages) {
        try {
          const fullMessage = await this.gmail.users.messages.get({
            userId: 'me',
            id: message.id,
            format: 'full',
          });

          const headers = fullMessage.data.payload.headers;
          const getHeader = (name: string) => 
            headers.find((h: any) => h.name.toLowerCase() === name.toLowerCase())?.value || '';

          // Extract body text
          let bodyText = '';
          let bodyHtml = '';

          const extractBody = (payload: any) => {
            if (payload.body && payload.body.data) {
              const content = Buffer.from(payload.body.data, 'base64').toString();
              if (payload.mimeType === 'text/plain') {
                bodyText = content;
              } else if (payload.mimeType === 'text/html') {
                bodyHtml = content;
              }
            }

            if (payload.parts) {
              payload.parts.forEach(extractBody);
            }
          };

          extractBody(fullMessage.data.payload);

          emails.push({
            id: message.id!,
            messageId: getHeader('Message-ID'),
            subject: getHeader('Subject'),
            from: getHeader('From'),
            fromName: this.extractName(getHeader('From')),
            to: getHeader('To'),
            receivedAt: new Date(parseInt(fullMessage.data.internalDate!)),
            bodyText: bodyText || this.htmlToText(bodyHtml),
            bodyHtml,
            inReplyTo: getHeader('In-Reply-To'),
            references: getHeader('References'),
          });
        } catch (error) {
          console.error('Error fetching message:', message.id, error);
        }
      }

      return emails;
    } catch (error) {
      console.error('Gmail fetch error:', error);
      return [];
    }
  }

  async markAsRead(messageId: string): Promise<void> {
    try {
      await this.gmail.users.messages.modify({
        userId: 'me',
        id: messageId,
        requestBody: {
          removeLabelIds: ['UNREAD'],
        },
      });
    } catch (error) {
      console.error('Gmail mark as read error:', error);
    }
  }

  async testConnection(): Promise<boolean> {
    try {
      await this.gmail.users.getProfile({ userId: 'me' });
      return true;
    } catch (error) {
      console.error('Gmail connection test failed:', error);
      return false;
    }
  }

  async getUserEmail(): Promise<string> {
    try {
      const profile = await this.gmail.users.getProfile({ userId: 'me' });
      return profile.data.emailAddress;
    } catch (error) {
      console.error('Error getting user email:', error);
      throw error;
    }
  }

  private extractName(fromHeader: string): string {
    const match = fromHeader.match(/^(.+?)\s*<.+>$/);
    return match ? match[1].replace(/"/g, '').trim() : fromHeader.split('@')[0];
  }

  private htmlToText(html: string): string {
    if (!html) return '';
    return html
      .replace(/<[^>]*>/g, '')
      .replace(/&nbsp;/g, ' ')
      .replace(/&amp;/g, '&')
      .replace(/&lt;/g, '<')
      .replace(/&gt;/g, '>')
      .replace(/&quot;/g, '"')
      .trim();
  }

  // Refresh access token if needed
  async refreshTokenIfNeeded(): Promise<OAuthTokens | null> {
    try {
      const { credentials } = await this.auth.refreshAccessToken();
      
      return {
        accessToken: credentials.access_token!,
        refreshToken: credentials.refresh_token,
        expiresAt: credentials.expiry_date ? new Date(credentials.expiry_date) : undefined,
      };
    } catch (error) {
      console.error('Token refresh failed:', error);
      return null;
    }
  }
}