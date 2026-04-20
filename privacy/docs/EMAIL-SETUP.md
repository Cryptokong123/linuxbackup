# Email Setup Guide

## Overview

Redactr uses SMTP to send removal request emails to data brokers. You can use any SMTP provider:
- Gmail (recommended for development)
- SendGrid (recommended for production)
- AWS SES
- Mailgun
- Any custom SMTP server

## Quick Setup

### Option 1: Gmail (Easiest for Development)

1. **Enable 2-Factor Authentication** on your Google account
   - Go to https://myaccount.google.com/security
   - Enable 2-Step Verification

2. **Create an App Password**
   - Go to https://myaccount.google.com/apppasswords
   - Select "Mail" and "Other (Custom name)"
   - Name it "Redactr"
   - Copy the 16-character password

3. **Add to .env**
   ```env
   SMTP_HOST=smtp.gmail.com
   SMTP_PORT=587
   SMTP_USER=your-email@gmail.com
   SMTP_PASSWORD=xxxx xxxx xxxx xxxx  # App password from step 2
   SMTP_FROM_EMAIL=your-email@gmail.com
   SMTP_FROM_NAME=Redactr Privacy Removal
   ```

4. **Test the configuration**
   - Go to Settings page in dashboard
   - Enter your email address
   - Click "Send Test Email"
   - Check your inbox

### Option 2: SendGrid (Recommended for Production)

1. **Create SendGrid Account**
   - Sign up at https://sendgrid.com
   - Verify your email

2. **Create API Key**
   - Go to Settings → API Keys
   - Create API Key with "Mail Send" permissions
   - Copy the API key

3. **Add to .env**
   ```env
   SMTP_HOST=smtp.sendgrid.net
   SMTP_PORT=587
   SMTP_USER=apikey
   SMTP_PASSWORD=SG.xxxxxxxxxxxxxxxxxxxxx  # API key from step 2
   SMTP_FROM_EMAIL=removals@yourdomain.com
   SMTP_FROM_NAME=Redactr
   ```

4. **Verify Sender Identity**
   - Go to Settings → Sender Authentication
   - Verify your domain or single sender email
   - This is required to send emails

### Option 3: AWS SES

1. **Setup AWS SES**
   - Go to AWS SES Console
   - Verify your domain or email
   - Request production access (if needed)

2. **Create SMTP Credentials**
   - Go to SMTP Settings
   - Create SMTP Credentials
   - Copy username and password

3. **Add to .env**
   ```env
   SMTP_HOST=email-smtp.us-east-1.amazonaws.com
   SMTP_PORT=587
   SMTP_USER=AKIAXXXXXXXXXXXXXXXX
   SMTP_PASSWORD=xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
   SMTP_FROM_EMAIL=removals@yourdomain.com
   SMTP_FROM_NAME=Redactr
   ```

## Testing

### Test via Dashboard
1. Go to `/dashboard/settings`
2. Enter your email address
3. Click "Send Test Email"
4. Check your inbox

### Test via API
```bash
curl -X POST http://localhost:3000/api/email/test \
  -H "Content-Type: application/json" \
  -d '{"email":"your-email@example.com"}'
```

### Check Connection Status
```bash
curl http://localhost:3000/api/email/test
```

## Email Sending Flow

### Automatic (Recommended)
1. User clicks "Start Scan"
2. System creates removal records with status "pending"
3. Background process automatically sends emails
4. Status updates to "sent" after successful delivery

### Manual Trigger
```bash
# Send all pending emails for authenticated user
curl -X POST http://localhost:3000/api/removals/send
```

### Cron Job (Production)
Set up a cron job to process pending emails every 5 minutes:

**Vercel Cron:**
```json
// vercel.json
{
  "crons": [{
    "path": "/api/cron/process-emails",
    "schedule": "*/5 * * * *"
  }]
}
```

**Manual Cron:**
```bash
# Add to crontab
*/5 * * * * curl -H "Authorization: Bearer YOUR_CRON_SECRET" https://yourdomain.com/api/cron/process-emails
```

## Rate Limiting

The email service includes built-in rate limiting:
- 2 second delay between emails (default)
- Processes 10 emails per batch (default)
- Prevents being flagged as spam

Adjust in `email-queue-service.ts`:
```typescript
await emailQueueService.processPendingRemovals(
  10,    // Batch size
  2000   // Delay in ms
);
```

## Troubleshooting

### "SMTP connection failed"
- Check your SMTP credentials
- Verify SMTP_HOST and SMTP_PORT are correct
- For Gmail, ensure App Password is used (not regular password)
- Check firewall/network settings

### "Authentication failed"
- Gmail: Use App Password, not account password
- SendGrid: Username must be "apikey"
- AWS SES: Verify SMTP credentials are correct

### "Sender not verified"
- SendGrid/AWS SES require sender verification
- Verify your domain or email address in provider settings

### Emails going to spam
- Set up SPF, DKIM, and DMARC records for your domain
- Use a verified domain (not Gmail for production)
- Avoid sending too many emails too quickly

## Production Recommendations

1. **Use a dedicated email service** (SendGrid, AWS SES, Mailgun)
2. **Verify your domain** with SPF/DKIM/DMARC
3. **Set up a dedicated subdomain** (e.g., removals.yourdomain.com)
4. **Monitor bounce rates** and adjust sending patterns
5. **Implement retry logic** for failed sends
6. **Use a queue system** (Redis, BullMQ) for high volume

## Environment Variables Reference

```env
# Required
SMTP_HOST=smtp.example.com          # SMTP server hostname
SMTP_PORT=587                        # SMTP port (587 for TLS, 465 for SSL)
SMTP_USER=your-username              # SMTP username
SMTP_PASSWORD=your-password          # SMTP password or API key

# Optional
SMTP_FROM_EMAIL=removals@domain.com  # From email address
SMTP_FROM_NAME=Redactr               # From name
CRON_SECRET=random-secret-key        # Protect cron endpoints
```

## Support

If you encounter issues:
1. Check the Settings page for connection status
2. Send a test email to verify configuration
3. Check server logs for detailed error messages
4. Verify environment variables are loaded correctly

