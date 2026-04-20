export interface EmailMessage {
  id: string;
  messageId: string;
  subject: string;
  from: string;
  fromName?: string;
  to: string;
  receivedAt: Date;
  bodyText: string;
  bodyHtml?: string;
  inReplyTo?: string;
  references?: string;
}

export interface EmailProvider {
  // Send email from user's account
  sendEmail(params: {
    to: string;
    subject: string;
    body: string;
    replyTo?: string;
  }): Promise<{ success: boolean; messageId?: string; error?: string }>;

  // Get emails since a specific date
  getEmails(since: Date): Promise<EmailMessage[]>;

  // Mark email as read
  markAsRead(messageId: string): Promise<void>;

  // Test connection
  testConnection(): Promise<boolean>;

  // Get user's email address
  getUserEmail(): Promise<string>;
}

export interface OAuthTokens {
  accessToken: string;
  refreshToken?: string;
  expiresAt?: Date;
}

export interface EmailConnectionConfig {
  provider: 'GOOGLE' | 'MICROSOFT' | 'YAHOO' | 'IMAP_SMTP';
  email: string;
  tokens?: OAuthTokens;
  imapConfig?: {
    host: string;
    port: number;
    secure: boolean;
    username: string;
    password: string;
  };
  smtpConfig?: {
    host: string;
    port: number;
    secure: boolean;
    username: string;
    password: string;
  };
}