# Design Document: Privacy Remover SaaS

## Overview

The Privacy Remover SaaS is built as a commercial wrapper around the open-source Eraser project. The architecture follows a layered approach where Eraser's core removal logic and broker database serve as the foundation, with SaaS features (authentication, payments, monitoring, dashboard) built on top. The system is designed for privacy-first operation with end-to-end encryption, minimal data storage, and transparent automation.

### Key Design Principles

1. **Fork-First Architecture**: Start with Eraser fork, extend without modifying core
2. **Privacy by Design**: AES-256-GCM encryption, minimal data retention, no credential storage
3. **Separation of Concerns**: Clear boundaries between Eraser core and SaaS features
4. **Automation-First**: Minimize manual user actions through intelligent parsing and categorization
5. **Scalability**: Support 750+ brokers per user with efficient batch processing
6. **Transparency**: Show users exactly what's automated vs. manual

### Technology Stack

- **Frontend**: Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS, shadcn/ui
- **Backend**: Next.js API Routes, Prisma ORM, PostgreSQL 15+
- **Authentication**: Clerk (email, Google, GitHub)
- **Payments**: Stripe (subscriptions, webhooks)
- **Email**: AWS SES (sending), IMAP/webhooks (receiving)
- **Hosting**: Vercel
- **Eraser Integration**: Git fork with upstream sync capability

## Architecture

### High-Level System Architecture

```mermaid
graph TB
    subgraph "Client Layer"
        Web[Next.js Web App]
        Mobile[Mobile Responsive UI]
    end
    
    subgraph "Authentication & Authorization"
        Clerk[Clerk Auth Service]
    end
    
    subgraph "Application Layer"
        API[Next.js API Routes]
        Auth[Auth Middleware]
        RateLimit[Rate Limiter]
    end
    
    subgraph "Business Logic Layer"
        ProfileMgr[Profile Manager]
        RemovalEngine[Removal Engine]
        ResponseParser[Response Parser]
        ActionQueue[Action Queue Manager]
        NotificationSvc[Notification Service]
        AnalyticsSvc[Analytics Service]
    end
    
    subgraph "Eraser Core"
        BrokerDB[Broker Database YAML]
        Templates[Email Templates]
        RemovalLogic[Core Removal Logic]
    end
    
    subgraph "Data Layer"
        Prisma[Prisma ORM]
        Postgres[(PostgreSQL)]
        Encryption[Encryption Service]
    end
    
    subgraph "External Services"
        Stripe[Stripe Payments]
        SES[AWS SES]
        IMAP[Email IMAP/Webhooks]
    end
    
    subgraph "Background Jobs"
        Cron[Cron Scheduler]
        RescanJob[Re-scan Jobs]
        EmailMonitor[Email Monitor]
    end
    
    Web --> API
    Mobile --> API
    API --> Auth
    Auth --> Clerk
    API --> RateLimit
    API --> ProfileMgr
    API --> RemovalEngine
    API --> ResponseParser
    API --> ActionQueue
    API --> NotificationSvc
    API --> AnalyticsSvc
    
    RemovalEngine --> BrokerDB
    RemovalEngine --> Templates
    RemovalEngine --> RemovalLogic
    
    ProfileMgr --> Encryption
    ProfileMgr --> Prisma
    RemovalEngine --> Prisma
    ResponseParser --> Prisma
    ActionQueue --> Prisma
    NotificationSvc --> Prisma
    AnalyticsSvc --> Prisma
    
    Prisma --> Postgres
    
    RemovalEngine --> SES
    ResponseParser --> IMAP
    NotificationSvc --> SES
    API --> Stripe
    
    Cron --> RescanJob
    Cron --> EmailMonitor
    RescanJob --> RemovalEngine
    EmailMonitor --> ResponseParser
```

### Data Flow: Removal Request Lifecycle

```mermaid
sequenceDiagram
    participant User
    participant WebApp
    participant API
    participant RemovalEngine
    participant Eraser
    participant SES
    participant Broker
    participant EmailMonitor
    participant ResponseParser
    
    User->>WebApp: Create Privacy Profile
    WebApp->>API: POST /api/profiles
    API->>API: Encrypt profile data
    API->>DB: Store encrypted profile
    
    User->>WebApp: Initiate Removal
    WebApp->>API: POST /api/removals/start
    API->>RemovalEngine: Generate removal requests
    RemovalEngine->>Eraser: Load broker database
    RemovalEngine->>Eraser: Load email templates
    RemovalEngine->>RemovalEngine: Personalize templates
    RemovalEngine->>SES: Send batch emails
    SES->>Broker: Removal request email
    RemovalEngine->>DB: Create RemovalRecords
    
    Broker->>IMAP: Response email
    EmailMonitor->>IMAP: Poll for responses
    EmailMonitor->>ResponseParser: Parse response
    ResponseParser->>ResponseParser: Categorize response
    ResponseParser->>DB: Update RemovalRecord
    ResponseParser->>ActionQueue: Create action if needed
    ResponseParser->>NotificationSvc: Trigger notification
```

## Components and Interfaces

### 1. Authentication & User Management

**Component**: `AuthService`

**Responsibilities**:
- Integrate with Clerk for authentication
- Manage user sessions
- Sync user data with local database
- Handle subscription tier access control

**Key Interfaces**:

```typescript
interface User {
  id: string;
  clerkUserId: string;
  email: string;
  subscriptionTier: 'FREE' | 'BASIC' | 'PRIORITY';
  subscriptionStatus: 'active' | 'canceled' | 'past_due';
  stripeCustomerId?: string;
  createdAt: Date;
  updatedAt: Date;
}

interface AuthService {
  getCurrentUser(): Promise<User | null>;
  requireAuth(): Promise<User>;
  requireTier(tier: SubscriptionTier): Promise<User>;
  syncUserFromClerk(clerkUser: ClerkUser): Promise<User>;
}
```

### 2. Subscription & Payment Management

**Component**: `SubscriptionService`

**Responsibilities**:
- Handle Stripe checkout sessions
- Process Stripe webhooks
- Manage subscription lifecycle
- Enforce tier-based feature access

**Key Interfaces**:

```typescript
interface SubscriptionService {
  createCheckoutSession(userId: string, tier: SubscriptionTier): Promise<string>;
  handleWebhook(event: StripeEvent): Promise<void>;
  updateSubscription(userId: string, tier: SubscriptionTier, status: string): Promise<void>;
  cancelSubscription(userId: string): Promise<void>;
  getSubscriptionStatus(userId: string): Promise<SubscriptionStatus>;
}

interface SubscriptionStatus {
  tier: SubscriptionTier;
  status: 'active' | 'canceled' | 'past_due';
  currentPeriodEnd?: Date;
  cancelAtPeriodEnd: boolean;
}
```

### 3. Privacy Profile Management

**Component**: `ProfileService`

**Responsibilities**:
- Encrypt/decrypt profile data
- Calculate profile completeness
- Manage multiple profiles per user
- Validate profile data

**Key Interfaces**:

```typescript
interface PrivacyProfile {
  id: string;
  userId: string;
  encryptedData: string; // AES-256-GCM encrypted JSON
  completenessScore: number; // 0-100
  createdAt: Date;
  updatedAt: Date;
}

interface ProfileData {
  fullName: string;
  currentAddress: Address;
  dateOfBirth: Date;
  phone: string;
  email: string;
  previousAddresses: Address[];
  relatives: string[];
  aliases: string[];
}

interface Address {
  street: string;
  city: string;
  state: string;
  zipCode: string;
  country: string;
}

interface ProfileService {
  createProfile(userId: string, data: ProfileData): Promise<PrivacyProfile>;
  updateProfile(profileId: string, data: Partial<ProfileData>): Promise<PrivacyProfile>;
  getProfile(profileId: string): Promise<ProfileData>;
  deleteProfile(profileId: string): Promise<void>;
  calculateCompleteness(data: ProfileData): number;
}
```

### 4. Encryption Service

**Component**: `EncryptionService`

**Responsibilities**:
- Encrypt sensitive data using AES-256-GCM
- Decrypt data for authorized access
- Manage encryption keys per user
- Secure key storage

**Key Interfaces**:

```typescript
interface EncryptionService {
  encrypt(data: string, userId: string): Promise<string>;
  decrypt(encryptedData: string, userId: string): Promise<string>;
  generateKey(userId: string): Promise<void>;
  rotateKey(userId: string): Promise<void>;
}
```

### 5. Eraser Integration Layer

**Component**: `EraserAdapter`

**Responsibilities**:
- Load and parse Eraser YAML broker database
- Access Eraser email templates
- Sync with upstream Eraser updates
- Maintain Eraser attribution

**Key Interfaces**:

```typescript
interface DataBroker {
  id: string;
  name: string;
  category: string;
  region: 'US' | 'UK' | 'EU';
  contactEmail: string;
  removalUrl?: string;
  templateType: 'GDPR' | 'CCPA' | 'GENERIC';
  eraserSourceId: string;
}

interface EraserAdapter {
  loadBrokerDatabase(): Promise<DataBroker[]>;
  syncBrokerDatabase(): Promise<void>;
  getTemplate(templateType: string): Promise<string>;
  getBrokersByRegion(region: string): Promise<DataBroker[]>;
  getBrokersByCategory(category: string): Promise<DataBroker[]>;
}
```

### 6. Removal Engine

**Component**: `RemovalEngine`

**Responsibilities**:
- Generate personalized removal emails
- Batch send emails via AWS SES
- Track removal requests
- Handle send failures and retries

**Key Interfaces**:

```typescript
interface BrokerRemovalRecord {
  id: string;
  userId: string;
  brokerId: string;
  status: 'pending' | 'sent' | 'completed' | 'needs_action' | 'rejected' | 'failed';
  requestSentAt?: Date;
  responseReceivedAt?: Date;
  responseCategory?: ResponseCategory;
  scanNumber: number;
  emailContentHash: string;
  createdAt: Date;
  updatedAt: Date;
}

type ResponseCategory = 
  | 'auto_removed'
  | 'needs_action'
  | 'requires_id'
  | 'requires_form'
  | 'confirmation_link'
  | 'rejected'
  | 'no_data_found';

interface RemovalEngine {
  generateRemovalRequests(userId: string, profileId: string): Promise<RemovalRequest[]>;
  sendRemovalRequests(requests: RemovalRequest[]): Promise<void>;
  retryFailedRequest(recordId: string): Promise<void>;
  getRemovalStatus(userId: string): Promise<RemovalStatus>;
}

interface RemovalRequest {
  brokerId: string;
  toEmail: string;
  subject: string;
  body: string;
  replyTo: string;
}

interface RemovalStatus {
  total: number;
  sent: number;
  completed: number;
  needsAction: number;
  pending: number;
  failed: number;
}
```

### 7. Email Response Parser

**Component**: `ResponseParser`

**Responsibilities**:
- Monitor incoming emails via IMAP/webhooks
- Match responses to removal records
- Categorize responses using NLP/keywords
- Extract actionable items (links, forms)

**Key Interfaces**:

```typescript
interface EmailResponse {
  id: string;
  from: string;
  subject: string;
  body: string;
  receivedAt: Date;
  threadId?: string;
}

interface ParsedResponse {
  category: ResponseCategory;
  confidence: number; // 0-100
  actionRequired: boolean;
  extractedLinks: string[];
  extractedFormUrls: string[];
  requiresId: boolean;
  summary: string;
}

interface ResponseParser {
  parseResponse(email: EmailResponse): Promise<ParsedResponse>;
  matchToRemovalRecord(email: EmailResponse): Promise<string | null>;
  categorizeResponse(body: string): Promise<ParsedResponse>;
  extractActionItems(body: string): Promise<ActionItem[]>;
}

interface ActionItem {
  type: 'link' | 'form' | 'id_verification';
  url?: string;
  description: string;
  priority: 'high' | 'medium' | 'low';
}
```

### 8. Action Queue Manager

**Component**: `ActionQueueService`

**Responsibilities**:
- Organize actions requiring user intervention
- Track action completion
- Prioritize actions
- Provide auto-fill data for forms

**Key Interfaces**:

```typescript
interface UserAction {
  id: string;
  userId: string;
  removalRecordId: string;
  type: 'confirmation_link' | 'web_form' | 'id_verification';
  description: string;
  url?: string;
  priority: 'high' | 'medium' | 'low';
  completed: boolean;
  completedAt?: Date;
  createdAt: Date;
}

interface ActionQueueService {
  getActionQueue(userId: string): Promise<UserAction[]>;
  completeAction(actionId: string): Promise<void>;
  trackLinkClick(actionId: string): Promise<void>;
  getAutoFillData(actionId: string): Promise<ProfileData>;
  getPriorityActions(userId: string): Promise<UserAction[]>;
}
```

### 9. Re-Scan Scheduler

**Component**: `RescanService`

**Responsibilities**:
- Schedule periodic re-scans based on tier
- Execute re-scan jobs
- Track re-scan history
- Manage scan numbers

**Key Interfaces**:

```typescript
interface ScheduledJob {
  id: string;
  userId: string;
  jobType: 'rescan';
  scheduledFor: Date;
  status: 'pending' | 'running' | 'completed' | 'failed';
  createdAt: Date;
  executedAt?: Date;
}

interface RescanService {
  scheduleRescan(userId: string, tier: SubscriptionTier): Promise<void>;
  executeRescan(userId: string): Promise<void>;
  cancelScheduledRescans(userId: string): Promise<void>;
  getNextRescanDate(userId: string): Promise<Date | null>;
  getRescanHistory(userId: string): Promise<RescanHistory[]>;
}

interface RescanHistory {
  scanNumber: number;
  executedAt: Date;
  brokersContacted: number;
  newRemovals: number;
  actionsRequired: number;
}
```

### 10. Analytics Service

**Component**: `AnalyticsService`

**Responsibilities**:
- Calculate removal statistics
- Generate progress charts
- Track regional/category breakdowns
- Export data to CSV/PDF

**Key Interfaces**:

```typescript
interface DashboardStats {
  totalBrokers: number;
  removalProgress: number; // percentage
  statusBreakdown: Record<string, number>;
  regionalBreakdown: Record<string, RemovalStatus>;
  categoryBreakdown: Record<string, RemovalStatus>;
  estimatedTimeToComplete: string;
  lastScanDate?: Date;
  nextScanDate?: Date;
}

interface AnalyticsService {
  getDashboardStats(userId: string): Promise<DashboardStats>;
  getProgressTimeSeries(userId: string): Promise<TimeSeriesData[]>;
  exportToCSV(userId: string): Promise<string>;
  exportToPDF(userId: string): Promise<Buffer>;
}

interface TimeSeriesData {
  date: Date;
  completed: number;
  pending: number;
  needsAction: number;
}
```

### 11. Notification Service

**Component**: `NotificationService`

**Responsibilities**:
- Send email notifications via AWS SES
- Create in-app notifications
- Manage notification preferences
- Generate weekly digests

**Key Interfaces**:

```typescript
interface UserNotification {
  id: string;
  userId: string;
  type: 'removal_confirmed' | 'action_needed' | 'rescan_complete' | 'payment_failed';
  title: string;
  message: string;
  read: boolean;
  createdAt: Date;
}

interface NotificationPreferences {
  userId: string;
  emailRemovalConfirmed: boolean;
  emailActionNeeded: boolean;
  emailRescanComplete: boolean;
  emailWeeklyDigest: boolean;
  inAppNotifications: boolean;
}

interface NotificationService {
  sendNotification(userId: string, type: string, data: any): Promise<void>;
  sendEmail(to: string, subject: string, body: string): Promise<void>;
  createInAppNotification(userId: string, notification: Partial<UserNotification>): Promise<void>;
  markAsRead(notificationId: string): Promise<void>;
  getUnreadCount(userId: string): Promise<number>;
  sendWeeklyDigest(userId: string): Promise<void>;
  updatePreferences(userId: string, prefs: Partial<NotificationPreferences>): Promise<void>;
}
```

## Data Models

### Database Schema (Prisma)

```prisma
model User {
  id                 String   @id @default(cuid())
  clerkUserId        String   @unique
  email              String   @unique
  subscriptionTier   SubscriptionTier @default(FREE)
  subscriptionStatus SubscriptionStatus @default(active)
  stripeCustomerId   String?
  createdAt          DateTime @default(now())
  updatedAt          DateTime @updatedAt
  
  profiles           PrivacyProfile[]
  removalRecords     BrokerRemovalRecord[]
  notifications      UserNotification[]
  scheduledJobs      ScheduledJob[]
  actions            UserAction[]
  preferences        NotificationPreferences?
  
  @@index([clerkUserId])
  @@index([email])
}

enum SubscriptionTier {
  FREE
  BASIC
  PRIORITY
}

enum SubscriptionStatus {
  active
  canceled
  past_due
}

model PrivacyProfile {
  id                String   @id @default(cuid())
  userId            String
  encryptedData     String   @db.Text
  completenessScore Int      @default(0)
  createdAt         DateTime @default(now())
  updatedAt         DateTime @updatedAt
  
  user              User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  
  @@index([userId])
}

model DataBroker {
  id              String   @id @default(cuid())
  name            String
  category        String
  region          Region
  contactEmail    String
  removalUrl      String?
  templateType    TemplateType
  eraserSourceId  String   @unique
  createdAt       DateTime @default(now())
  updatedAt       DateTime @updatedAt
  
  removalRecords  BrokerRemovalRecord[]
  
  @@index([region])
  @@index([category])
}

enum Region {
  US
  UK
  EU
}

enum TemplateType {
  GDPR
  CCPA
  GENERIC
}

model BrokerRemovalRecord {
  id                 String   @id @default(cuid())
  userId             String
  brokerId           String
  status             RemovalStatus @default(pending)
  requestSentAt      DateTime?
  responseReceivedAt DateTime?
  responseCategory   ResponseCategory?
  scanNumber         Int      @default(1)
  emailContentHash   String
  responseBody       String?  @db.Text
  createdAt          DateTime @default(now())
  updatedAt          DateTime @updatedAt
  
  user               User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  broker             DataBroker @relation(fields: [brokerId], references: [id])
  actions            UserAction[]
  
  @@index([userId])
  @@index([brokerId])
  @@index([status])
  @@index([scanNumber])
}

enum RemovalStatus {
  pending
  sent
  completed
  needs_action
  rejected
  failed
}

enum ResponseCategory {
  auto_removed
  needs_action
  requires_id
  requires_form
  confirmation_link
  rejected
  no_data_found
}

model UserAction {
  id               String   @id @default(cuid())
  userId           String
  removalRecordId  String
  type             ActionType
  description      String
  url              String?
  priority         Priority @default(medium)
  completed        Boolean  @default(false)
  completedAt      DateTime?
  createdAt        DateTime @default(now())
  
  user             User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  removalRecord    BrokerRemovalRecord @relation(fields: [removalRecordId], references: [id], onDelete: Cascade)
  
  @@index([userId])
  @@index([completed])
}

enum ActionType {
  confirmation_link
  web_form
  id_verification
}

enum Priority {
  high
  medium
  low
}

model UserNotification {
  id        String   @id @default(cuid())
  userId    String
  type      NotificationType
  title     String
  message   String   @db.Text
  read      Boolean  @default(false)
  createdAt DateTime @default(now())
  
  user      User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  
  @@index([userId])
  @@index([read])
}

enum NotificationType {
  removal_confirmed
  action_needed
  rescan_complete
  payment_failed
}

model ScheduledJob {
  id          String   @id @default(cuid())
  userId      String
  jobType     JobType
  scheduledFor DateTime
  status      JobStatus @default(pending)
  createdAt   DateTime @default(now())
  executedAt  DateTime?
  
  user        User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  
  @@index([userId])
  @@index([scheduledFor])
  @@index([status])
}

enum JobType {
  rescan
}

enum JobStatus {
  pending
  running
  completed
  failed
}

model NotificationPreferences {
  id                    String  @id @default(cuid())
  userId                String  @unique
  emailRemovalConfirmed Boolean @default(true)
  emailActionNeeded     Boolean @default(true)
  emailRescanComplete   Boolean @default(true)
  emailWeeklyDigest     Boolean @default(true)
  inAppNotifications    Boolean @default(true)
  
  user                  User    @relation(fields: [userId], references: [id], onDelete: Cascade)
}
```

### Encryption Strategy

**Encrypted Fields**: All fields in `PrivacyProfile.encryptedData` JSON:
- fullName
- currentAddress (all fields)
- dateOfBirth
- phone
- email
- previousAddresses (all entries)
- relatives (all entries)
- aliases (all entries)

**Encryption Algorithm**: AES-256-GCM

**Key Management**:
- One encryption key per user
- Keys stored in environment variables or secure key management service (AWS KMS)
- Key derivation using user ID as salt
- Keys never logged or exposed in API responses

**Implementation**:
```typescript
// Encryption flow
const profileData = { fullName: "John Doe", ... };
const jsonString = JSON.stringify(profileData);
const encryptedData = await encryptionService.encrypt(jsonString, userId);
await prisma.privacyProfile.create({ data: { userId, encryptedData } });

// Decryption flow
const profile = await prisma.privacyProfile.findUnique({ where: { id } });
const jsonString = await encryptionService.decrypt(profile.encryptedData, userId);
const profileData = JSON.parse(jsonString);
```



## API Endpoints

### Authentication Endpoints

**POST /api/auth/sync**
- Sync Clerk user to local database
- Called after Clerk authentication
- Creates or updates User record

### Profile Endpoints

**GET /api/profiles/:id**
- Retrieve decrypted privacy profile
- Requires authentication
- Returns ProfileData

**POST /api/profiles**
- Create new privacy profile
- Encrypts data before storage
- Returns PrivacyProfile with completeness score

**PUT /api/profiles/:id**
- Update existing privacy profile
- Re-encrypts modified data
- Recalculates completeness score

**DELETE /api/profiles/:id**
- Permanently delete privacy profile
- Cascades to related removal records

### Removal Endpoints

**POST /api/removals/start**
- Initiate removal process for user
- Generates and sends emails to all applicable brokers
- Requires BASIC or PRIORITY tier
- Returns job ID for tracking

**GET /api/removals/status**
- Get current removal status for user
- Returns RemovalStatus with counts

**GET /api/removals/records**
- List all removal records for user
- Supports filtering by status, region, category
- Paginated response

**POST /api/removals/retry/:recordId**
- Retry failed removal request
- Re-sends email to broker

### Action Queue Endpoints

**GET /api/actions**
- Get action queue for user
- Grouped by action type
- Sorted by priority

**POST /api/actions/:id/complete**
- Mark action as completed
- Updates removal record status

**GET /api/actions/:id/autofill**
- Get auto-fill data for action
- Returns decrypted profile data

### Analytics Endpoints

**GET /api/analytics/dashboard**
- Get dashboard statistics
- Returns DashboardStats

**GET /api/analytics/timeseries**
- Get progress over time
- Returns TimeSeriesData[]

**GET /api/analytics/export/csv**
- Export removal data as CSV
- Streams file download

**GET /api/analytics/export/pdf**
- Export removal data as PDF
- Generates and streams PDF

### Notification Endpoints

**GET /api/notifications**
- Get user notifications
- Paginated, sorted by date

**POST /api/notifications/:id/read**
- Mark notification as read

**GET /api/notifications/unread-count**
- Get count of unread notifications

**GET /api/notifications/preferences**
- Get notification preferences

**PUT /api/notifications/preferences**
- Update notification preferences

### Subscription Endpoints

**POST /api/subscriptions/checkout**
- Create Stripe checkout session
- Returns checkout URL

**POST /api/subscriptions/portal**
- Create Stripe customer portal session
- Returns portal URL

**POST /api/webhooks/stripe**
- Handle Stripe webhooks
- Processes subscription events

### Broker Endpoints

**GET /api/brokers**
- List all data brokers
- Supports filtering by region, category
- Paginated response

**GET /api/brokers/:id**
- Get single broker details

### Cron/Background Job Endpoints

**POST /api/cron/rescan**
- Trigger re-scan job
- Protected by cron secret
- Processes all users due for re-scan

**POST /api/cron/email-monitor**
- Check for new email responses
- Protected by cron secret
- Parses and categorizes responses

## Security Considerations

### Authentication & Authorization

1. **Clerk Integration**
   - All routes require valid Clerk session token
   - Middleware validates token on every request
   - User ID extracted from Clerk token

2. **Tier-Based Access Control**
   - FREE tier: Read-only access to brokers and profile creation
   - BASIC tier: Full removal features, 90-day re-scans
   - PRIORITY tier: All features, weekly re-scans
   - Middleware enforces tier restrictions

3. **API Rate Limiting**
   - 100 requests per minute per user
   - Redis-based rate limiting
   - Exempt webhook endpoints

### Data Protection

1. **Encryption at Rest**
   - AES-256-GCM for all PII in PrivacyProfile
   - Unique encryption key per user
   - Keys stored in AWS KMS or environment variables
   - Never log decrypted data

2. **Encryption in Transit**
   - TLS 1.3 for all connections
   - HTTPS enforced via Vercel
   - Secure headers (HSTS, CSP, X-Frame-Options)

3. **Minimal Data Storage**
   - No authentication credentials stored
   - No payment card details stored
   - Email content stored only for parsing (30-day retention)
   - User can delete all data on demand

4. **Input Validation**
   - Zod schemas for all API inputs
   - Sanitize user inputs to prevent XSS
   - Parameterized queries to prevent SQL injection
   - Email validation before sending

### Third-Party Security

1. **Clerk**
   - Handles all authentication
   - MFA support available
   - Session management

2. **Stripe**
   - PCI-DSS compliant
   - Webhook signature verification
   - No card data touches our servers

3. **AWS SES**
   - DKIM/SPF configured
   - Bounce and complaint handling
   - Rate limiting to prevent abuse

### Compliance

1. **GDPR Compliance**
   - Right to access: Export API
   - Right to erasure: Delete account API
   - Right to portability: CSV/PDF export
   - Privacy policy clearly states data usage

2. **CCPA Compliance**
   - Disclosure of data collection
   - Right to delete
   - Right to opt-out of data sale (we don't sell data)

## Deployment Architecture

### Infrastructure

```
┌─────────────────────────────────────────────────┐
│                   Vercel                        │
│  ┌───────────────────────────────────────────┐ │
│  │         Next.js Application               │ │
│  │  - Web App (SSR + Client)                 │ │
│  │  - API Routes                             │ │
│  │  - Edge Functions                         │ │
│  └───────────────────────────────────────────┘ │
└─────────────────────────────────────────────────┘
                      │
        ┌─────────────┼─────────────┐
        │             │             │
        ▼             ▼             ▼
┌──────────────┐ ┌──────────┐ ┌──────────────┐
│   Clerk      │ │  Stripe  │ │   AWS SES    │
│   (Auth)     │ │ (Payment)│ │   (Email)    │
└──────────────┘ └──────────┘ └──────────────┘
                      │
                      ▼
        ┌─────────────────────────┐
        │   PostgreSQL Database   │
        │   (Railway/Supabase)    │
        │  - User data            │
        │  - Removal records      │
        │  - Broker database      │
        └─────────────────────────┘
                      │
                      ▼
        ┌─────────────────────────┐
        │   Redis (Upstash)       │
        │  - Rate limiting        │
        │  - Session cache        │
        └─────────────────────────┘
```

### Environment Variables

```bash
# Database
DATABASE_URL=postgresql://...

# Authentication
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_...
CLERK_SECRET_KEY=sk_...

# Payments
STRIPE_SECRET_KEY=sk_...
STRIPE_WEBHOOK_SECRET=whsec_...
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_...

# Email
AWS_SES_ACCESS_KEY_ID=...
AWS_SES_SECRET_ACCESS_KEY=...
AWS_SES_REGION=us-east-1

# Encryption
ENCRYPTION_KEY=... # 32-byte key for AES-256

# Cron
CRON_SECRET=... # Protect cron endpoints

# Monitoring
SENTRY_DSN=...
```

### Deployment Process

1. **Development**
   - Local PostgreSQL via Docker
   - Clerk development instance
   - Stripe test mode
   - AWS SES sandbox

2. **Staging**
   - Vercel preview deployments
   - Separate database instance
   - Stripe test mode
   - AWS SES sandbox

3. **Production**
   - Vercel production deployment
   - Production database with backups
   - Stripe live mode
   - AWS SES production (out of sandbox)
   - Automated deployments on main branch merge

### Monitoring & Observability

1. **Error Tracking**: Sentry for error monitoring
2. **Logging**: Vercel logs + structured logging
3. **Metrics**: Custom metrics for removal success rates
4. **Alerts**: Email alerts for critical errors
5. **Uptime Monitoring**: Vercel analytics + external monitoring

## Testing Strategy

### Unit Tests

**Coverage Areas**:
- Encryption/decryption functions
- Email template generation
- Response parsing logic
- Profile completeness calculation
- Date calculations for re-scans

**Framework**: Jest + React Testing Library

**Example**:
```typescript
describe('EncryptionService', () => {
  it('should encrypt and decrypt data correctly', async () => {
    const service = new EncryptionService();
    const data = 'sensitive data';
    const userId = 'user123';
    
    const encrypted = await service.encrypt(data, userId);
    const decrypted = await service.decrypt(encrypted, userId);
    
    expect(decrypted).toBe(data);
    expect(encrypted).not.toBe(data);
  });
});
```

### Integration Tests

**Coverage Areas**:
- API endpoint flows
- Database operations
- Stripe webhook handling
- Email sending via SES
- Clerk authentication flow

**Framework**: Jest + Supertest

**Example**:
```typescript
describe('POST /api/profiles', () => {
  it('should create encrypted profile', async () => {
    const response = await request(app)
      .post('/api/profiles')
      .set('Authorization', `Bearer ${validToken}`)
      .send({
        fullName: 'John Doe',
        currentAddress: { ... }
      });
    
    expect(response.status).toBe(201);
    expect(response.body.completenessScore).toBeGreaterThan(0);
    
    // Verify encryption
    const profile = await prisma.privacyProfile.findUnique({
      where: { id: response.body.id }
    });
    expect(profile.encryptedData).not.toContain('John Doe');
  });
});
```

### End-to-End Tests

**Coverage Areas**:
- Complete user signup flow
- Profile creation and removal initiation
- Action queue interaction
- Subscription upgrade flow

**Framework**: Playwright

**Example**:
```typescript
test('complete removal flow', async ({ page }) => {
  // Sign up
  await page.goto('/signup');
  await page.fill('[name="email"]', 'test@example.com');
  await page.click('button[type="submit"]');
  
  // Create profile
  await page.goto('/profile');
  await page.fill('[name="fullName"]', 'John Doe');
  // ... fill other fields
  await page.click('button:has-text("Save Profile")');
  
  // Upgrade to BASIC
  await page.goto('/pricing');
  await page.click('button:has-text("Subscribe to BASIC")');
  // ... complete Stripe checkout
  
  // Initiate removal
  await page.goto('/dashboard');
  await page.click('button:has-text("Start Removal Process")');
  
  // Verify status
  await expect(page.locator('text=750 removal requests sent')).toBeVisible();
});
```

### Property-Based Tests

**Coverage Areas**:
- Email template generation with various inputs
- Encryption/decryption with random data
- Profile completeness calculation
- Response categorization

**Framework**: fast-check

**Example**:
```typescript
import fc from 'fast-check';

describe('Email Template Generation', () => {
  it('should always generate valid email structure', () => {
    fc.assert(
      fc.property(
        fc.record({
          fullName: fc.string({ minLength: 1 }),
          email: fc.emailAddress(),
          address: fc.record({
            street: fc.string(),
            city: fc.string(),
            state: fc.string(),
            zipCode: fc.string()
          })
        }),
        (profileData) => {
          const email = generateRemovalEmail(broker, profileData);
          
          // Properties that must hold
          expect(email.to).toMatch(/^[^\s@]+@[^\s@]+\.[^\s@]+$/);
          expect(email.subject).toBeTruthy();
          expect(email.body).toContain(profileData.fullName);
          expect(email.body.length).toBeGreaterThan(100);
        }
      )
    );
  });
});
```

## Correctness Properties

### Property 1: Encryption Reversibility
**Validates: Requirement 23**

For all valid profile data and user IDs:
```
decrypt(encrypt(data, userId), userId) === data
```

**Test Strategy**: Generate random profile data, encrypt, decrypt, verify equality

### Property 2: Profile Completeness Monotonicity
**Validates: Requirement 3**

For any profile data, adding more fields never decreases completeness:
```
completeness(profile) <= completeness(profile + additionalField)
```

**Test Strategy**: Generate profiles with varying field counts, verify score increases

### Property 3: Email Template Personalization
**Validates: Requirement 5**

For all generated emails:
```
email.body.contains(profile.fullName) AND
email.body.contains(profile.email) AND
email.replyTo === profile.email
```

**Test Strategy**: Generate emails with random profiles, verify all personal data present

### Property 4: Removal Record Uniqueness
**Validates: Requirement 6**

For any user and broker combination in a single scan:
```
count(RemovalRecords WHERE userId=X AND brokerId=Y AND scanNumber=N) <= 1
```

**Test Strategy**: Attempt to create duplicate records, verify constraint enforcement

### Property 5: Tier-Based Feature Access
**Validates: Requirement 2**

For all users:
```
IF tier === FREE THEN canSendRemovals === false
IF tier === BASIC OR tier === PRIORITY THEN canSendRemovals === true
```

**Test Strategy**: Test API endpoints with different tier users, verify access control

### Property 6: Re-Scan Scheduling Correctness
**Validates: Requirement 11**

For all users with active subscriptions:
```
IF tier === BASIC THEN nextScanDate === lastScanDate + 90 days
IF tier === PRIORITY THEN nextScanDate === lastScanDate + 30 days
```

**Test Strategy**: Create users with different tiers, verify scheduled dates

### Property 7: Response Categorization Consistency
**Validates: Requirement 8**

For any broker response:
```
categorize(response).confidence >= 0 AND
categorize(response).confidence <= 100 AND
categorize(response).category IN validCategories
```

**Test Strategy**: Generate various response texts, verify valid categorization

### Property 8: Action Queue Completeness
**Validates: Requirement 9**

For all removal records with status "needs_action":
```
EXISTS(UserAction WHERE removalRecordId = record.id)
```

**Test Strategy**: Create removal records with various statuses, verify action creation

### Property 9: Data Export Completeness
**Validates: Requirement 15**

For any user's export:
```
exportedRecordCount === databaseRecordCount(userId)
```

**Test Strategy**: Create removal records, export, verify all records present

### Property 10: Notification Delivery
**Validates: Requirement 16**

For all enabled notification types:
```
IF event occurs AND preference.enabled THEN notification created
```

**Test Strategy**: Trigger events with various preference settings, verify notifications

## Implementation Phases

### Phase 1: Foundation (Week 1-2)
- Set up Next.js project with TypeScript
- Configure Prisma with PostgreSQL
- Implement Clerk authentication
- Create basic UI with shadcn/ui
- Set up Vercel deployment

### Phase 2: Eraser Integration (Week 2-3)
- Fork Eraser repository
- Import broker YAML database
- Seed PostgreSQL with brokers
- Extract and adapt email templates
- Test template generation

### Phase 3: Core Features (Week 3-5)
- Privacy profile management with encryption
- Removal engine implementation
- AWS SES integration
- Batch email sending
- Basic dashboard

### Phase 4: Response Monitoring (Week 5-6)
- Email response parsing
- Response categorization
- Action queue implementation
- Auto-fill functionality

### Phase 5: Subscriptions (Week 6-7)
- Stripe integration
- Subscription tiers
- Payment webhooks
- Tier-based access control

### Phase 6: Automation (Week 7-8)
- Re-scan scheduling
- Cron jobs
- Background processing
- Historical tracking

### Phase 7: Analytics & Notifications (Week 8-9)
- Dashboard statistics
- Progress charts
- Email notifications
- In-app notifications
- Export functionality

### Phase 8: Marketing & Polish (Week 9-10)
- Landing page
- Pricing page
- How it works page
- Privacy policy & terms
- Mobile responsiveness
- Performance optimization

### Phase 9: Testing & QA (Week 10-11)
- Unit tests
- Integration tests
- E2E tests
- Property-based tests
- Security audit
- Load testing

### Phase 10: Launch Preparation (Week 11-12)
- Production environment setup
- Monitoring and alerts
- Documentation
- Demo video
- Launch announcement
- Initial marketing

## Success Metrics

### Technical Metrics
- API response time < 200ms (p95)
- Email delivery rate > 95%
- Database query time < 50ms (p95)
- Uptime > 99.9%
- Error rate < 0.1%

### Business Metrics
- Free to paid conversion > 5%
- Monthly churn < 5%
- Average removal completion rate > 70%
- User satisfaction (NPS) > 50
- Support ticket volume < 10 per 100 users

### Product Metrics
- Profile completion rate > 80%
- Action completion rate > 60%
- Re-scan engagement > 90%
- Export usage > 20%
- Mobile usage > 40%

## Risks & Mitigations

### Risk 1: Email Deliverability
**Impact**: High - Core feature depends on email delivery
**Mitigation**: 
- Configure DKIM/SPF properly
- Monitor bounce rates
- Use reputable email service (AWS SES)
- Implement retry logic
- Provide manual fallback options

### Risk 2: Broker Response Parsing Accuracy
**Impact**: Medium - Affects automation quality
**Mitigation**:
- Start with rule-based parsing
- Collect real responses for training
- Implement confidence scoring
- Manual review for low confidence
- Continuous improvement based on feedback

### Risk 3: Encryption Key Management
**Impact**: High - Data breach if keys compromised
**Mitigation**:
- Use AWS KMS for key storage
- Rotate keys periodically
- Never log keys
- Implement key access auditing
- Use separate keys per environment

### Risk 4: Stripe Webhook Reliability
**Impact**: Medium - Subscription status sync issues
**Mitigation**:
- Verify webhook signatures
- Implement idempotency
- Log all webhook events
- Manual reconciliation process
- Stripe dashboard monitoring

### Risk 5: Eraser Upstream Changes
**Impact**: Low - Breaking changes in Eraser
**Mitigation**:
- Pin Eraser version
- Test before merging updates
- Maintain adapter layer
- Document dependencies
- Fork if necessary

### Risk 6: Scalability
**Impact**: Medium - Performance degradation at scale
**Mitigation**:
- Database indexing
- Caching strategy
- Background job queues
- Rate limiting
- Load testing before launch

## Future Enhancements

### Post-Launch Features
1. Mobile app (React Native)
2. Browser extension for auto-fill
3. Family account management
4. White-label for privacy consultants
5. API for developers
6. Zapier/IFTTT integrations
7. Multi-language support
8. Advanced analytics with ML predictions
9. Broker reputation scoring
10. Community-driven broker database updates

### Potential Integrations
- Password managers (1Password, LastPass)
- Identity protection services
- Credit monitoring services
- VPN providers
- Privacy-focused browsers

## Conclusion

This design provides a comprehensive blueprint for building the Privacy Remover SaaS on top of the Eraser foundation. The architecture prioritizes privacy, automation, and user experience while maintaining clear separation between open-source core and commercial features. The phased implementation approach allows for iterative development and early user feedback, while the property-based testing strategy ensures correctness and reliability.
