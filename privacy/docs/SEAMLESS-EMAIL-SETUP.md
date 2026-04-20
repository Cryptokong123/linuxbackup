# Seamless Email Integration Setup

This guide explains how to set up the new seamless email integration that allows users to connect their Gmail, Outlook, or other email accounts directly to Redactr.

## Overview

The new email system supports:
- **Gmail** - OAuth 2.0 integration via Google APIs
- **Outlook/Hotmail** - OAuth 2.0 integration via Microsoft Graph
- **Yahoo Mail** - IMAP/SMTP with app passwords
- **Other Providers** - IMAP/SMTP fallback for any email provider

## Benefits

### For Users
- ✅ **Completely seamless** - no manual forwarding needed
- ✅ **Emails from their actual address** - better deliverability and trust
- ✅ **Automatic response processing** - real-time status updates
- ✅ **Secure OAuth** - no password storage, revocable access

### For the Product
- ✅ **Better user experience** = higher conversion rates
- ✅ **Professional appearance** - emails come from user's domain
- ✅ **Faster processing** - no manual forwarding delays
- ✅ **More accurate parsing** - direct access to email metadata

## Setup Instructions

### 1. Google OAuth Setup

1. **Go to Google Cloud Console**
   - Visit: https://console.cloud.google.com/
   - Create a new project or select existing one

2. **Enable Gmail API**
   - Go to "APIs & Services" → "Library"
   - Search for "Gmail API" and enable it

3. **Create OAuth Credentials**
   - Go to "APIs & Services" → "Credentials"
   - Click "Create Credentials" → "OAuth 2.0 Client IDs"
   - Application type: "Web application"
   - Authorized redirect URIs: `http://localhost:3000/api/auth/google/callback`
   - For production: `https://yourdomain.com/api/auth/google/callback`

4. **Add to Environment Variables**
   ```env
   GOOGLE_CLIENT_ID=your-google-client-id
   GOOGLE_CLIENT_SECRET=your-google-client-secret
   GOOGLE_REDIRECT_URI=http://localhost:3000/api/auth/google/callback
   ```

### 2. Microsoft OAuth Setup

1. **Go to Azure Portal**
   - Visit: https://portal.azure.com/
   - Navigate to "Azure Active Directory" → "App registrations"

2. **Register New Application**
   - Click "New registration"
   - Name: "Redactr Email Integration"
   - Supported account types: "Accounts in any organizational directory and personal Microsoft accounts"
   - Redirect URI: `http://localhost:3000/api/auth/microsoft/callback`

3. **Configure API Permissions**
   - Go to "API permissions"
   - Add permissions for Microsoft Graph:
     - `Mail.Read` - Read user mail
     - `Mail.Send` - Send mail as user
     - `User.Read` - Read user profile

4. **Create Client Secret**
   - Go to "Certificates & secrets"
   - Click "New client secret"
   - Copy the secret value (shown only once)

5. **Add to Environment Variables**
   ```env
   MICROSOFT_CLIENT_ID=your-microsoft-client-id
   MICROSOFT_CLIENT_SECRET=your-microsoft-client-secret
   MICROSOFT_REDIRECT_URI=http://localhost:3000/api/auth/microsoft/callback
   ```

### 3. Database Migration

Run the database migration to add the new email connection tables:

```bash
npx prisma db push
```

This adds the `EmailConnection` table to store user email connections securely.

## User Flow

### 1. Connect Email Account

Users can connect their email accounts in Settings:

1. **Gmail Users**: Click "Connect Gmail" → OAuth flow → Automatic connection
2. **Outlook Users**: Click "Connect Outlook" → OAuth flow → Automatic connection  
3. **Other Providers**: Fill IMAP/SMTP form with app password

### 2. Automatic Email Sending

When users start a scan:

1. System generates removal request emails
2. Emails are sent **from the user's actual email address**
3. Brokers receive emails that appear to come directly from the user
4. Better deliverability and trust compared to third-party SMTP

### 3. Automatic Response Processing

When brokers respond:

1. System automatically monitors user's inbox
2. Responses are parsed and categorized automatically
3. Removal status is updated in real-time
4. Users see progress without any manual action

## Security & Privacy

### OAuth Security
- **No password storage** - only OAuth tokens are stored (encrypted)
- **Scoped permissions** - only email read/send access
- **Revocable access** - users can disconnect anytime
- **Industry standard** - OAuth 2.0 is used by all major platforms

### Data Handling
- **Minimal data access** - only process emails related to removal requests
- **Encrypted storage** - all tokens encrypted with AES-256
- **No permanent storage** - email content is processed and discarded
- **Clear audit trail** - all actions logged for transparency

### Compliance
- **GDPR compliant** - users control their data and can revoke access
- **SOC 2 ready** - follows security best practices
- **Privacy by design** - minimal data collection and processing

## Fallback Options

### SMTP Fallback
If OAuth fails or user prefers not to connect their account:
- System falls back to configured SMTP server
- Emails sent from service email with user's email as reply-to
- Still functional but less seamless experience

### IMAP/SMTP for Other Providers
For providers without OAuth support:
- Users can configure IMAP/SMTP manually
- Supports app passwords for security
- Auto-fills common provider settings (Yahoo, etc.)

## Monitoring & Troubleshooting

### Connection Status
- Users can see connection status in Settings
- Last sync time displayed for each connected account
- Easy disconnect/reconnect options

### Error Handling
- Automatic token refresh for expired OAuth tokens
- Graceful fallback to SMTP if user provider fails
- Clear error messages for connection issues

### Logs
- All email operations logged for debugging
- OAuth flows tracked for troubleshooting
- Performance metrics for optimization

## Migration from Old System

### Existing Users
- Old forwarding system remains functional
- Users can optionally upgrade to seamless integration
- Gradual migration with clear benefits communication

### New Users
- Seamless integration is the default experience
- Forwarding system available as fallback option
- Clear setup wizard guides through connection process

## Production Deployment

### Environment Variables
Ensure all OAuth credentials are configured:

```env
# Google OAuth
GOOGLE_CLIENT_ID=your-production-google-client-id
GOOGLE_CLIENT_SECRET=your-production-google-client-secret
GOOGLE_REDIRECT_URI=https://yourdomain.com/api/auth/google/callback

# Microsoft OAuth  
MICROSOFT_CLIENT_ID=your-production-microsoft-client-id
MICROSOFT_CLIENT_SECRET=your-production-microsoft-client-secret
MICROSOFT_REDIRECT_URI=https://yourdomain.com/api/auth/microsoft/callback
```

### OAuth Redirect URIs
Update OAuth applications with production URLs:
- Google: Add `https://yourdomain.com/api/auth/google/callback`
- Microsoft: Add `https://yourdomain.com/api/auth/microsoft/callback`

### SSL/HTTPS
OAuth providers require HTTPS in production:
- Ensure SSL certificate is properly configured
- Test OAuth flows in production environment
- Monitor for any redirect URI mismatches

## Support & Maintenance

### Regular Tasks
- Monitor OAuth token refresh rates
- Check email connection health
- Review error logs for patterns
- Update provider settings as needed

### User Support
- Help users with OAuth connection issues
- Guide through app password setup for IMAP
- Troubleshoot email delivery problems
- Assist with provider-specific configurations

This seamless email integration transforms Redactr from a manual forwarding system to a fully automated privacy protection service, significantly improving user experience and conversion rates.