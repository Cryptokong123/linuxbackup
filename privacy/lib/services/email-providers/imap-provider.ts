import { EmailProvider, EmailMessage } from './types';
import nodemailer from 'nodemailer';
import Imap from 'imap';
import { simpleParser } from 'mailparser';

interface IMAPConfig {
  host: string;
  port: number;
  secure: boolean;
  username: string;
  password: string;
}

export class IMAPEmailProvider implements EmailProvider {
  private imapConfig: IMAPConfig;
  private smtpConfig: IMAPConfig;
  private transporter: any;

  constructor(imapConfig: IMAPConfig, smtpConfig: IMAPConfig) {
    this.imapConfig = imapConfig;
    this.smtpConfig = smtpConfig;
    
    this.transporter = nodemailer.createTransporter({
      host: smtpConfig.host,
      port: smtpConfig.port,
      secure: smtpConfig.secure,
      auth: {
        user: smtpConfig.username,
        pass: smtpConfig.password,
      },
    });
  }

  async sendEmail(params: {
    to: string;
    subject: string;
    body: string;
    replyTo?: string;
  }): Promise<{ success: boolean; messageId?: string; error?: string }> {
    try {
      const info = await this.transporter.sendMail({
        from: this.smtpConfig.username,
        to: params.to,
        replyTo: params.replyTo || this.smtpConfig.username,
        subject: params.subject,
        text: params.body,
      });

      return {
        success: true,
        messageId: info.messageId,
      };
    } catch (error) {
      console.error('SMTP send error:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  }

  async getEmails(since: Date): Promise<EmailMessage[]> {
    return new Promise((resolve, reject) => {
      const imap = new Imap({
        user: this.imapConfig.username,
        password: this.imapConfig.password,
        host: this.imapConfig.host,
        port: this.imapConfig.port,
        tls: this.imapConfig.secure,
        tlsOptions: { rejectUnauthorized: false },
      });

      const emails: EmailMessage[] = [];

      imap.once('ready', () => {
        imap.openBox('INBOX', true, (err) => {
          if (err) {
            reject(err);
            return;
          }

          // Search for emails since the specified date
          const searchCriteria = ['ALL', ['SINCE', since]];
          
          imap.search(searchCriteria, (err, results) => {
            if (err) {
              reject(err);
              return;
            }

            if (!results || results.length === 0) {
              imap.end();
              resolve([]);
              return;
            }

            const fetch = imap.fetch(results, { bodies: '' });
            let processed = 0;

            fetch.on('message', (msg) => {
              let buffer = '';
              
              msg.on('body', (stream) => {
                stream.on('data', (chunk) => {
                  buffer += chunk.toString('utf8');
                });
              });

              msg.once('end', async () => {
                try {
                  const parsed = await simpleParser(buffer);
                  
                  emails.push({
                    id: parsed.messageId || `imap-${Date.now()}-${Math.random()}`,
                    messageId: parsed.messageId || '',
                    subject: parsed.subject || '',
                    from: parsed.from?.text || '',
                    fromName: parsed.from?.value?.[0]?.name || '',
                    to: parsed.to?.text || '',
                    receivedAt: parsed.date || new Date(),
                    bodyText: parsed.text || '',
                    bodyHtml: parsed.html || undefined,
                    inReplyTo: parsed.inReplyTo || undefined,
                    references: parsed.references?.join(' ') || undefined,
                  });
                } catch (parseError) {
                  console.error('Error parsing email:', parseError);
                }

                processed++;
                if (processed === results.length) {
                  imap.end();
                  resolve(emails);
                }
              });
            });

            fetch.once('error', (err) => {
              reject(err);
            });
          });
        });
      });

      imap.once('error', (err) => {
        reject(err);
      });

      imap.connect();
    });
  }

  async markAsRead(messageId: string): Promise<void> {
    // IMAP mark as read implementation
    return new Promise((resolve, reject) => {
      const imap = new Imap({
        user: this.imapConfig.username,
        password: this.imapConfig.password,
        host: this.imapConfig.host,
        port: this.imapConfig.port,
        tls: this.imapConfig.secure,
      });

      imap.once('ready', () => {
        imap.openBox('INBOX', false, (err) => {
          if (err) {
            reject(err);
            return;
          }

          imap.search([['HEADER', 'MESSAGE-ID', messageId]], (err, results) => {
            if (err || !results.length) {
              imap.end();
              resolve();
              return;
            }

            imap.addFlags(results, '\\Seen', (err) => {
              imap.end();
              if (err) reject(err);
              else resolve();
            });
          });
        });
      });

      imap.connect();
    });
  }

  async testConnection(): Promise<boolean> {
    try {
      await this.transporter.verify();
      
      // Test IMAP connection
      return new Promise((resolve) => {
        const imap = new Imap({
          user: this.imapConfig.username,
          password: this.imapConfig.password,
          host: this.imapConfig.host,
          port: this.imapConfig.port,
          tls: this.imapConfig.secure,
        });

        imap.once('ready', () => {
          imap.end();
          resolve(true);
        });

        imap.once('error', () => {
          resolve(false);
        });

        imap.connect();
      });
    } catch (error) {
      return false;
    }
  }

  async getUserEmail(): Promise<string> {
    return this.imapConfig.username;
  }
}