import { EmailProvider, EmailMessage, OAuthTokens } from './types';

export class MicrosoftEmailProvider implements EmailProvider {
  private accessToken: string;
  private baseUrl = 'https://graph.microsoft.com/v1.0';

  constructor(tokens: OAuthTokens) {
    this.accessToken = tokens.accessToken;
  }

  async sendEmail(params: {
    to: string;
    subject: string;
    body: string;
    replyTo?: string;
  }): Promise<{ success: boolean; messageId?: string; error?: string }> {
    try {
      const message = {
        subject: params.subject,
        body: {
          contentType: 'Text',
          content: params.body,
        },
        toRecipients: [
          {
            emailAddress: {
              address: params.to,
            },
          },
        ],
        replyTo: params.replyTo ? [
          {
            emailAddress: {
              address: params.replyTo,
            },
          },
        ] : undefined,
      };

      const response = await fetch(`${this.baseUrl}/me/sendMail`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${this.accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ message }),
      });

      if (!response.ok) {
        const error = await response.text();
        return {
          success: false,
          error: `Microsoft Graph API error: ${error}`,
        };
      }

      return {
        success: true,
        messageId: response.headers.get('request-id') || undefined,
      };
    } catch (error) {
      console.error('Microsoft send error:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  }

  async getEmails(since: Date): Promise<EmailMessage[]> {
    try {
      const sinceIso = since.toISOString();
      const filter = `receivedDateTime ge ${sinceIso}`;
      
      const response = await fetch(
        `${this.baseUrl}/me/messages?$filter=${encodeURIComponent(filter)}&$top=100&$orderby=receivedDateTime desc`,
        {
          headers: {
            'Authorization': `Bearer ${this.accessToken}`,
          },
        }
      );

      if (!response.ok) {
        throw new Error(`Microsoft Graph API error: ${response.statusText}`);
      }

      const data = await response.json();
      
      return data.value.map((msg: any) => ({
        id: msg.id,
        messageId: msg.internetMessageId || msg.id,
        subject: msg.subject || '',
        from: msg.from?.emailAddress?.address || '',
        fromName: msg.from?.emailAddress?.name || '',
        to: msg.toRecipients?.[0]?.emailAddress?.address || '',
        receivedAt: new Date(msg.receivedDateTime),
        bodyText: msg.body?.contentType === 'text' ? msg.body.content : this.htmlToText(msg.body?.content || ''),
        bodyHtml: msg.body?.contentType === 'html' ? msg.body.content : undefined,
        inReplyTo: msg.inReplyTo,
        references: msg.references,
      }));
    } catch (error) {
      console.error('Microsoft fetch error:', error);
      return [];
    }
  }

  async markAsRead(messageId: string): Promise<void> {
    try {
      await fetch(`${this.baseUrl}/me/messages/${messageId}`, {
        method: 'PATCH',
        headers: {
          'Authorization': `Bearer ${this.accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          isRead: true,
        }),
      });
    } catch (error) {
      console.error('Microsoft mark as read error:', error);
    }
  }

  async testConnection(): Promise<boolean> {
    try {
      const response = await fetch(`${this.baseUrl}/me`, {
        headers: {
          'Authorization': `Bearer ${this.accessToken}`,
        },
      });
      return response.ok;
    } catch (error) {
      console.error('Microsoft connection test failed:', error);
      return false;
    }
  }

  async getUserEmail(): Promise<string> {
    try {
      const response = await fetch(`${this.baseUrl}/me`, {
        headers: {
          'Authorization': `Bearer ${this.accessToken}`,
        },
      });

      if (!response.ok) {
        throw new Error('Failed to get user profile');
      }

      const data = await response.json();
      return data.mail || data.userPrincipalName;
    } catch (error) {
      console.error('Error getting user email:', error);
      throw error;
    }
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
}