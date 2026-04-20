# Dashboard Requirements

## Overview
The dashboard is the primary interface where users manage their privacy profiles, monitor removal requests, and track their data protection progress. It should provide a clear overview of their privacy status and enable quick actions.

## User Stories

### US-1: Profile Management (Global)
**As a** user  
**I want to** create and manage my privacy profile with international support  
**So that** I can provide sufficient information for brokers worldwide to identify me

**Acceptance Criteria:**
- User can create a new privacy profile with personal information
- User can view their existing profile
- User can edit their profile information
- User can see profile completeness score
- Profile data is encrypted before storage
- User receives confirmation when profile is saved
- **Global Fields Support:**
  - Multiple previous addresses (with date ranges)
  - Previous names / aliases / maiden names
  - Multiple phone numbers (with country codes)
  - National ID numbers (SSN, NIN, etc.) - optional, encrypted
  - Passport number - optional, encrypted
  - Driver's license number - optional, encrypted
  - Country-specific address formats (UK postcode, US ZIP+4, etc.)
  - International date formats
- Profile shows completeness percentage (more fields = better broker identification)
- Tooltips explain why each field helps with removal requests

### US-2: Removal Request Overview
**As a** user  
**I want to** see the status of my data removal requests  
**So that** I can track progress and know which brokers have been contacted

**Acceptance Criteria:**
- Dashboard displays total number of brokers
- Shows count of removal requests sent
- Shows count of completed removals
- Shows count of pending/in-progress requests
- Shows count of requests requiring action
- Visual progress indicators (charts/graphs)

### US-3: Quick Actions
**As a** user  
**I want to** perform common actions quickly from the dashboard  
**So that** I can efficiently manage my privacy

**Acceptance Criteria:**
- Button to create/edit privacy profile
- Button to start new removal scan
- Button to view all brokers
- Button to upgrade subscription
- Actions are clearly labeled and accessible

### US-4: Recent Activity Feed
**As a** user  
**I want to** see recent activity on my account  
**So that** I stay informed about removal progress

**Acceptance Criteria:**
- Shows recent removal confirmations
- Shows recent requests sent
- Shows actions that need attention
- Activity is sorted by date (newest first)
- Each activity item shows timestamp
- Limit to 10 most recent items

### US-5: Broker Removal Status List
**As a** user  
**I want to** see a list of brokers and their removal status  
**So that** I can track which brokers have my data removed

**Acceptance Criteria:**
- List shows broker name, category, and status
- Status indicators: Pending, Sent, Completed, Needs Action, Failed
- Filterable by status
- Searchable by broker name
- Shows date of last action
- Paginated or infinite scroll for large lists

### US-6: Subscription Status
**As a** user  
**I want to** see my current subscription tier and usage  
**So that** I know my plan limits and can upgrade if needed

**Acceptance Criteria:**
- Shows current subscription tier (Free, Basic, Premium)
- Shows usage stats (removals used vs. limit)
- Shows next billing date (if applicable)
- Clear upgrade CTA for free users
- Link to manage subscription

### US-7: Notifications Center
**As a** user  
**I want to** see important notifications and alerts  
**So that** I can respond to actions that need my attention

**Acceptance Criteria:**
- Notification badge shows unread count
- Notifications categorized by type (removal_confirmed, action_needed, rescan_complete, payment_failed)
- Mark as read functionality
- Link to relevant action from notification
- Notifications persist until dismissed
- Shows notification title and message

### US-8: Actions Required
**As a** user  
**I want to** see actions that require my attention  
**So that** I can complete removal requests that need manual steps

**Acceptance Criteria:**
- Shows list of actions requiring user input
- Action types: confirmation_link, web_form, id_verification
- Shows priority level (high, medium, low)
- Shows description and URL (if applicable)
- Mark action as completed
- Filter by completed/pending status

### US-9: Scheduled Rescans
**As a** user  
**I want to** schedule periodic rescans of brokers  
**So that** I can ensure my data stays removed

**Acceptance Criteria:**
- View upcoming scheduled rescans
- Shows next scan date
- Shows scan status (pending, running, completed, failed)
- Ability to trigger manual rescan (Premium users)
- Shows last scan results

### US-11: Email Inbox Monitoring
**As a** user  
**I want to** monitor broker responses to my removal requests  
**So that** I can track replies and take action when needed

**Acceptance Criteria:**
- Dashboard displays user's connected email address (from Clerk)
- Shows inbox of broker responses (emails received from brokers)
- Matches responses to original removal requests (even if reply-from address differs)
- Example: Request sent to privacy@broker.com, response from disclosure@broker.com
- Shows email thread/conversation history for each broker
- Displays email subject, sender, date, and preview
- Click to view full email content
- Mark emails as read/unread
- Filter by: Unread, Requires Action, Completed, All
- Search emails by broker name or content
- Email parsing detects:
  - Confirmation of removal
  - Request for additional information
  - Request for ID verification
  - Rejection/refusal
  - No data found responses

### US-12: Broker Response Tracking
**As a** user  
**I want to** see the full conversation history with each broker  
**So that** I can understand the status and any actions needed

**Acceptance Criteria:**
- Each broker removal record shows email thread
- Thread includes: Original request sent + all responses received
- Shows sender email address (may differ from broker's primary contact)
- Displays timestamps for each message
- Highlights action items extracted from responses
- Shows response category (auto_removed, needs_action, requires_id, etc.)
- Link to take action directly from response (if URL provided)
- Ability to manually mark response as handled
- Shows if waiting for user action vs. waiting for broker response

### US-14: Data Export
**As a** user  
**I want to** see my email connection status  
**So that** I know if broker responses are being monitored

**Acceptance Criteria:**
- Shows connected email address (from Clerk account)
- Displays last sync time
- Shows count of unprocessed emails
- Alert if email monitoring is disconnected
- Instructions to reconnect if needed
- Option to change monitoring email (if different from Clerk email)
- Shows which email address removal requests are sent from
**As a** user  
**I want to** export my removal request history  
**So that** I can keep records for my own purposes

**Acceptance Criteria:**
- Export button available on dashboard
- Export includes all removal records
- Export format: CSV or JSON
- Export includes timestamps and status
- Download initiates immediately

## Functional Requirements

### FR-1: Dashboard Layout
- Responsive design (mobile, tablet, desktop)
- Sidebar navigation (optional, collapsible on mobile)
- Main content area with cards/sections
- Consistent with #404040 dark theme
- Loading states for async data

### FR-2: Data Fetching
- Fetch user profile on page load
- Fetch removal statistics
- Fetch recent activity
- Fetch broker removal records
- Handle loading and error states gracefully

### FR-3: Real-time Updates
- Poll for updates every 30 seconds (optional)
- Show loading indicator during refresh
- Update counts and status without full page reload

### FR-4: Performance
- Initial page load < 2 seconds
- Smooth animations and transitions
- Optimistic UI updates where possible
- Lazy load broker list if large

### FR-5: Security
- Require authentication (Clerk)
- Encrypt sensitive data display
- Mask partial personal information
- Secure API endpoints

## Non-Functional Requirements

### NFR-1: Accessibility
- WCAG 2.1 AA compliance
- Keyboard navigation support
- Screen reader compatible
- Sufficient color contrast

### NFR-2: Browser Support
- Chrome (latest 2 versions)
- Firefox (latest 2 versions)
- Safari (latest 2 versions)
- Edge (latest 2 versions)

### NFR-3: Mobile Responsiveness
- Fully functional on mobile devices
- Touch-friendly interface
- Optimized for small screens

## Design Inspiration (from Incogni)
- Clean, minimal interface
- Card-based layout
- Clear status indicators
- Progress visualization
- Action-oriented design
- Subscription management prominent

## Additional Feature Suggestions

### Suggested Enhancements

1. **Bulk Actions**
   - Select multiple brokers and send removal requests at once
   - Bulk mark as complete/handled
   - Useful for users with many brokers

2. **Progress Timeline**
   - Visual timeline showing removal journey
   - Milestones: Profile created → Requests sent → Responses received → Removals confirmed
   - Estimated completion time based on broker response rates

3. **Broker Response Time Stats**
   - Show average response time per broker
   - Highlight slow responders
   - Set expectations for users

4. **Smart Recommendations**
   - Suggest which brokers to prioritize based on:
     - Data sensitivity (people search sites first)
     - Response rate (high success rate brokers)
     - User's location/region

5. **Email Templates Preview**
   - Let users preview the email that will be sent before sending
   - Show personalized template with their data
   - Build trust and transparency

6. **Removal Success Rate**
   - Show percentage of successful removals
   - Compare to platform average
   - Gamification element to encourage completion

7. **Regional Compliance Badges**
   - Show GDPR/CCPA compliance status
   - Display legal rights per region
   - Educational content about privacy laws

8. **Mobile App Notifications**
   - Push notifications for broker responses
   - Quick actions from notifications
   - Better engagement on mobile

9. **Family/Multi-Profile Management** (Premium)
   - Manage profiles for family members
   - Separate dashboards per profile
   - Bulk operations across profiles

10. **Automated Follow-ups**
    - Auto-send follow-up emails if no response after X days
    - Escalation templates
    - Configurable reminder schedule

11. **Broker Rating System**
    - Users rate their experience with each broker
    - Community-driven broker difficulty scores
    - Help others know what to expect

12. **Data Breach Alerts**
    - Monitor if user's email appears in breaches
    - Suggest additional brokers to contact
    - Integration with Have I Been Pwned API

## Out of Scope (for v1)
- Real-time WebSocket updates
- Advanced analytics/charts
- Bulk actions on multiple brokers
- Custom notification preferences UI
- Multi-profile support

## Success Metrics
- User completes profile creation within 5 minutes
- User can understand removal status at a glance
- Dashboard loads in < 2 seconds
- 90% of users can navigate without help
- Mobile usage accounts for 40%+ of traffic

## Technical Implementation Notes

### Database Models Used
- **User**: Clerk user ID, email, subscription tier/status, Stripe customer ID
- **PrivacyProfile**: Encrypted user data, completeness score, **previous addresses, aliases, international IDs**
- **DataBroker**: Broker info (name, category, region, contact, removal URL)
- **BrokerRemovalRecord**: Tracks removal requests (status, dates, response, **email thread**)
- **UserAction**: Actions requiring user attention (links, forms, verification)
- **UserNotification**: In-app notifications
- **ScheduledJob**: Rescan scheduling
- **NotificationPreferences**: User notification settings
- **EmailMessage** (NEW): Stores email thread between user and brokers
- **EmailAccount** (NEW): User's connected email for monitoring

### Existing Services
- **EraserAdapter**: Broker queries, stats, email generation
- **TemplateService**: GDPR/CCPA/Generic email templates
- **Clerk Webhooks**: User creation/update/deletion sync

### New Services Needed
- **EmailMonitorService**: Poll user's email inbox for broker responses
- **EmailParserService**: Parse broker responses, extract actions, categorize
- **EmailMatchingService**: Match responses to original requests (fuzzy matching on broker name/domain)
- **EncryptionService**: Encrypt/decrypt sensitive profile data (IDs, passport, etc.)
- **ProfileCompletenessService**: Calculate profile completeness score

### API Endpoints Needed (New)
- `GET /api/dashboard/stats` - Overview statistics
- `GET /api/dashboard/activity` - Recent activity feed
- `GET /api/dashboard/removals` - Removal records list
- `GET /api/dashboard/actions` - Actions requiring attention
- `POST /api/dashboard/actions/:id/complete` - Mark action complete
- `GET /api/dashboard/notifications` - User notifications
- `PATCH /api/dashboard/notifications/:id/read` - Mark notification read
- `POST /api/dashboard/export` - Export removal history
- `POST /api/dashboard/rescan` - Trigger manual rescan
- **`GET /api/dashboard/inbox`** - Get broker response emails
- **`GET /api/dashboard/inbox/:brokerId/thread`** - Get email thread for specific broker
- **`PATCH /api/dashboard/inbox/:emailId/read`** - Mark email as read
- **`GET /api/dashboard/email-status`** - Get email connection status
- **`POST /api/profile/complete`** - Save/update user profile with all fields

### Email Integration Options
1. **IMAP/SMTP Integration** (Recommended)
   - User provides email credentials (encrypted storage)
   - Backend polls IMAP for new messages
   - Matches responses to sent requests
   - Pros: Works with any email provider
   - Cons: Requires storing email credentials

2. **Email Forwarding** (Alternative)
   - User forwards broker responses to unique address (e.g., user-id@responses.redactr.com)
   - System parses forwarded emails
   - Pros: No credential storage needed
   - Cons: Manual forwarding required

3. **OAuth Email Integration** (Best UX)
   - OAuth with Gmail/Outlook/etc.
   - Automated polling with refresh tokens
   - Pros: Secure, no password storage
   - Cons: Limited to supported providers

**Recommendation**: Start with Email Forwarding (v1), add OAuth integration (v2)

## Dependencies
- Clerk authentication (already integrated)
- Prisma database access (already configured)
- Existing profile creation flow (needs API endpoint)
- Broker removal tracking system (schema exists, needs implementation)
- Email sending service (needs integration)
- Encryption service for profile data (needs implementation)

## Risks & Mitigations
- **Risk**: Slow database queries with many records
  - **Mitigation**: Implement pagination, caching, and database indexing
  
- **Risk**: User confusion about removal status
  - **Mitigation**: Clear status labels, tooltips, and help text
  
- **Risk**: Mobile performance issues
  - **Mitigation**: Optimize bundle size, lazy loading, and minimize re-renders

## Timeline Estimate
- Requirements & Design: 1 day
- Implementation: 3-5 days
- Testing & Refinement: 1-2 days
- **Total**: 5-8 days

## Priority
**HIGH** - Dashboard is the core user experience and primary interface for the application.
