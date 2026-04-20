# Remaining Tasks

## Completed ✅
1. **Profile Display** - Shows data with edit buttons, locked fields for name/DOB/country
2. **Scan All Brokers** - Removed region selection, now scans all brokers at once
3. **Subscription Display** - Shows plan, usage, and limits clearly
4. **Centered Forms** - All forms now use `max-w-4xl mx-auto` for centering

## High Priority 🔴

### 1. Password-Based Encryption
**Current Issue**: Encryption uses ENCRYPTION_MASTER_KEY from .env, not user password
**Solution Needed**:
- Add password field during profile creation
- Derive encryption key from user password using PBKDF2
- Store salt in database (not the password!)
- Require password to decrypt profile data
- Add "Change Password" feature

**Files to Update**:
- `lib/services/encryption-service.ts` - Add password-based key derivation
- `components/profile/ProfileForm.tsx` - Add password field
- `app/api/profile/route.ts` - Handle password-based encryption
- `prisma/schema.prisma` - Add `encryptionSalt` field to PrivacyProfile

### 2. Email Account Connection
**Goal**: Let users connect their email to monitor broker responses automatically

**Options**:
A. **OAuth (Gmail/Outlook)** - Best UX
   - Use Gmail API or Microsoft Graph API
   - Request read-only email access
   - Automatically fetch and parse broker responses
   
B. **IMAP Connection** - More universal
   - User provides IMAP credentials
   - Store encrypted in database
   - Poll inbox periodically for new emails
   
C. **Email Forwarding** - Simplest
   - Generate unique forwarding address per user
   - User sets up forwarding rule
   - Parse incoming emails via webhook

**Recommended**: Start with Option C (email forwarding), add OAuth later

**Files to Create**:
- `app/api/email/forward/route.ts` - Webhook to receive forwarded emails
- `components/settings/EmailConnectionForm.tsx` - UI for setup
- Update `app/dashboard/settings/page.tsx` - Add email connection section

### 3. Manual Unsubscribe Management
**Goal**: Let users manually unsubscribe from specific brokers

**Features Needed**:
- List of all brokers with "Unsubscribe" button
- Track which brokers user has unsubscribed from
- Don't include unsubscribed brokers in future scans
- Show unsubscribe history

**Files to Update**:
- `app/brokers/page.tsx` - Add unsubscribe buttons
- `app/api/removals/unsubscribe/route.ts` - New endpoint
- `prisma/schema.prisma` - Add `unsubscribedAt` field to BrokerRemovalRecord

## Medium Priority 🟡

### 4. Profile Field Editing
**Current**: Edit buttons exist but don't work
**Needed**:
- Modal or inline editing for editable fields
- API endpoint to update specific fields
- Re-encrypt profile data after edit
- Validation for each field type

### 5. Email Integration Testing
**Needed**:
- Test email sending with real SMTP
- Test email parsing with real broker responses
- Test email matching algorithm
- Handle edge cases (different reply-from addresses)

### 6. Subscription Management
**Needed**:
- Stripe integration for payments
- Upgrade/downgrade flows
- Usage tracking and limits enforcement
- Billing portal

## Low Priority 🟢

### 7. Advanced Features
- Scheduled rescans (quarterly/annually)
- Export data (PDF report of all removals)
- Email notifications for broker responses
- Two-factor authentication
- Activity log

### 8. UI Polish
- Loading states for all async operations
- Better error messages
- Success animations
- Mobile responsiveness improvements
- Dark mode toggle (currently always dark)

## Security Considerations 🔒

### Critical Security Issues to Address:
1. **Password-based encryption** - Currently using shared master key
2. **Email credentials storage** - Must be encrypted if storing IMAP passwords
3. **Rate limiting** - Add rate limits to all API endpoints
4. **CSRF protection** - Ensure all POST endpoints are protected
5. **Input validation** - Validate all user inputs server-side
6. **SQL injection** - Prisma handles this, but verify all raw queries
7. **XSS protection** - Sanitize all user-generated content

## Next Steps

**Immediate (This Session)**:
1. Implement password-based encryption
2. Add email forwarding setup
3. Add manual unsubscribe feature

**Short Term (Next Session)**:
1. Test email integration end-to-end
2. Implement profile field editing
3. Add Stripe integration

**Long Term**:
1. Advanced features
2. Mobile app
3. API for third-party integrations
