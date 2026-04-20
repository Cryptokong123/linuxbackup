# Dashboard Design Document

## 1. Architecture Overview

### 1.1 System Components
```
┌─────────────────────────────────────────────────────────────┐
│                        Frontend (Next.js)                    │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐      │
│  │  Dashboard   │  │   Profile    │  │    Inbox     │      │
│  │     Page     │  │    Form      │  │    View      │      │
│  └──────────────┘  └──────────────┘  └──────────────┘      │
└─────────────────────────────────────────────────────────────┘
                            │
                            ▼
┌─────────────────────────────────────────────────────────────┐
│                      API Routes (Next.js)                    │
│  /api/dashboard/*  │  /api/profile/*  │  /api/inbox/*       │
└─────────────────────────────────────────────────────────────┘
                            │
                            ▼
┌─────────────────────────────────────────────────────────────┐
│                      Services Layer                          │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐      │
│  │  Encryption  │  │    Email     │  │   Profile    │      │
│  │   Service    │  │   Monitor    │  │ Completeness │      │
│  └──────────────┘  └──────────────┘  └──────────────┘      │
└─────────────────────────────────────────────────────────────┘
                            │
                            ▼
┌─────────────────────────────────────────────────────────────┐
│                    Database (PostgreSQL)                     │
│  User │ PrivacyProfile │ BrokerRemovalRecord │ EmailMessage │
└─────────────────────────────────────────────────────────────┘
```

### 1.2 Data Flow
1. User authenticates via Clerk
2. Dashboard fetches encrypted profile data
3. Profile decrypted client-side for display
4. Email monitor polls for broker responses
5. Responses matched to removal records
6. Dashboard updates with real-time status

## 2. Security Architecture

### 2.1 AES-256-GCM Encryption

**All personal information MUST be encrypted with AES-256-GCM before storage.**

#### Encrypted Fields
- Full name (first, middle, last)
- Previous names / aliases / maiden names
- Date of birth
- Email address (for removal requests)
- Phone numbers (all)
- Current address (street, city, state, zip, country)
- Previous addresses (all historical addresses)
- National ID numbers (SSN, NIN, etc.)
- Passport numbers
- Driver's license numbers
- Any other PII

#### Encryption Implementation
```typescript
// lib/services/encryption-service.ts
import crypto from 'crypto';

export class EncryptionService {
  private algorithm = 'aes-256-gcm';
  private keyLength = 32; // 256 bits
  
  // Derive encryption key from user's Clerk ID + master secret
  private deriveKey(userId: string): Buffer {
    const masterSecret = process.env.ENCRYPTION_MASTER_KEY!;
    return crypto.pbkdf2Sync(
      userId,
      masterSecret,
      100000, // iterations
      this.keyLength,
      'sha256'
    );
  }
  
  encrypt(data: string, userId: string): string {
    const key = this.deriveKey(userId);
    const iv = crypto.randomBytes(16);
    const cipher = crypto.createCipheriv(this.algorithm, key, iv);
    
    let encrypted = cipher.update(data, 'utf8', 'hex');
    encrypted += cipher.final('hex');
    
    const authTag = cipher.getAuthTag();
    
    // Return: iv:authTag:encryptedData
    return `${iv.toString('hex')}:${authTag.toString('hex')}:${encrypted}`;
  }
  
  decrypt(encryptedData: string, userId: string): string {
    const key = this.deriveKey(userId);
    const [ivHex, authTagHex, encrypted] = encryptedData.split(':');
    
    const iv = Buffer.from(ivHex, 'hex');
    const authTag = Buffer.from(authTagHex, 'hex');
    
    const decipher = crypto.createDecipheriv(this.algorithm, key, iv);
    decipher.setAuthTag(authTag);
    
    let decrypted = decipher.update(encrypted, 'hex', 'utf8');
    decrypted += decipher.final('utf8');
    
    return decrypted;
  }
}
```

#### Key Management
- Master encryption key stored in environment variable
- Per-user keys derived from Clerk user ID + master key
- Keys never stored in database
- Keys rotated annually (with re-encryption migration)

### 2.2 Data Access Control
- Profile data only accessible by authenticated user
- API endpoints validate Clerk session
- No admin access to decrypted PII
- Audit logging for all profile access

## 3. Database Schema Updates

### 3.1 Enhanced PrivacyProfile Model
```prisma
model PrivacyProfile {
  id                String   @id @default(cuid())
  userId            String
  
  // Encrypted JSON containing all PII
  encryptedData     String   @db.Text
  
  // Metadata (not encrypted)
  completenessScore Int      @default(0)
  lastUpdated       DateTime @updatedAt
  createdAt         DateTime @default(now())
  
  user              User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  
  @@index([userId])
}

// Encrypted data structure:
interface EncryptedProfileData {
  // Basic Info
  firstName: string;
  middleName?: string;
  lastName: string;
  dateOfBirth: string;
  
  // Contact
  email: string;
  phoneNumbers: Array<{
    number: string;
    countryCode: string;
    type: 'mobile' | 'home' | 'work';
  }>;
  
  // Current Address
  currentAddress: {
    street: string;
    city: string;
    state: string;
    zipCode: string;
    country: string;
  };
  
  // Previous Addresses
  previousAddresses: Array<{
    street: string;
    city: string;
    state: string;
    zipCode: string;
    country: string;
    dateFrom: string;
    dateTo: string;
  }>;
  
  // Previous Names
  previousNames: Array<{
    firstName: string;
    middleName?: string;
    lastName: string;
    type: 'maiden' | 'alias' | 'legal';
    dateFrom: string;
    dateTo?: string;
  }>;
  
  // Optional IDs (highly sensitive)
  nationalIds?: Array<{
    type: 'SSN' | 'NIN' | 'SIN' | 'TFN' | 'other';
    number: string;
    country: string;
  }>;
  
  passportNumber?: string;
  driverLicenseNumber?: string;
  driverLicenseState?: string;
}
```

### 3.2 New EmailMessage Model
```prisma
model EmailMessage {
  id                String   @id @default(cuid())
  userId            String
  removalRecordId   String?
  
  // Email metadata
  messageId         String   @unique // Email Message-ID header
  inReplyTo         String?  // In-Reply-To header
  subject           String
  fromAddress       String
  toAddress         String
  receivedAt        DateTime
  
  // Content
  bodyText          String   @db.Text
  bodyHtml          String?  @db.Text
  
  // Status
  isRead            Boolean  @default(false)
  isProcessed       Boolean  @default(false)
  
  // Parsed data
  responseCategory  ResponseCategory?
  extractedActions  Json?    // Array of action items
  
  createdAt         DateTime @default(now())
  
  user              User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  removalRecord     BrokerRemovalRecord? @relation(fields: [removalRecordId], references: [id])
  
  @@index([userId])
  @@index([removalRecordId])
  @@index([isRead])
  @@index([receivedAt])
}
```

### 3.3 Enhanced BrokerRemovalRecord
```prisma
model BrokerRemovalRecord {
  // ... existing fields ...
  
  // Email tracking
  requestEmailId    String?  // ID of sent email
  requestSentFrom   String?  // Email address used to send
  lastResponseAt    DateTime? // Last broker response received
  responseCount     Int      @default(0)
  
  // Relations
  emailMessages     EmailMessage[]
}
```

## 4. API Endpoints Design

### 4.1 Dashboard Stats
```typescript
// GET /api/dashboard/stats
interface DashboardStats {
  profile: {
    exists: boolean;
    completenessScore: number;
    lastUpdated: string;
  };
  removals: {
    total: number;
    sent: number;
    completed: number;
    pending: number;
    needsAction: number;
    failed: number;
  };
  brokers: {
    total: number;
    byRegion: Record<string, number>;
  };
  subscription: {
    tier: 'FREE' | 'BASIC' | 'PREMIUM';
    status: 'active' | 'canceled' | 'past_due';
    removalsUsed: number;
    removalsLimit: number;
  };
  inbox: {
    unreadCount: number;
    lastSyncedAt: string;
  };
}
```

### 4.2 Profile Management
```typescript
// POST /api/profile/save
interface SaveProfileRequest {
  // All fields encrypted client-side before sending
  encryptedData: string;
}

interface SaveProfileResponse {
  success: boolean;
  completenessScore: number;
  missingFields: string[];
}

// GET /api/profile
interface GetProfileResponse {
  encryptedData: string; // Decrypt client-side
  completenessScore: number;
  lastUpdated: string;
}
```

### 4.3 Inbox Management
```typescript
// GET /api/inbox
interface InboxResponse {
  emails: Array<{
    id: string;
    subject: string;
    fromAddress: string;
    receivedAt: string;
    isRead: boolean;
    brokerName?: string;
    removalRecordId?: string;
    responseCategory?: string;
    preview: string; // First 200 chars
  }>;
  pagination: {
    page: number;
    pageSize: number;
    total: number;
  };
}

// GET /api/inbox/:brokerId/thread
interface EmailThreadResponse {
  broker: {
    id: string;
    name: string;
    contactEmail: string;
  };
  messages: Array<{
    id: string;
    direction: 'sent' | 'received';
    subject: string;
    from: string;
    to: string;
    sentAt: string;
    bodyText: string;
    bodyHtml?: string;
  }>;
}
```

## 5. Services Implementation

### 5.1 Profile Completeness Service
```typescript
// lib/services/profile-completeness-service.ts
export class ProfileCompletenessService {
  calculateScore(profile: EncryptedProfileData): number {
    const weights = {
      // Required fields (60%)
      firstName: 10,
      lastName: 10,
      dateOfBirth: 10,
      email: 10,
      currentAddress: 20,
      
      // Optional but helpful (40%)
      middleName: 5,
      phoneNumbers: 10,
      previousAddresses: 10,
      previousNames: 5,
      nationalIds: 10,
    };
    
    let score = 0;
    
    // Calculate based on filled fields
    if (profile.firstName) score += weights.firstName;
    if (profile.lastName) score += weights.lastName;
    // ... etc
    
    return Math.min(score, 100);
  }
  
  getMissingFields(profile: EncryptedProfileData): string[] {
    const missing: string[] = [];
    
    if (!profile.firstName) missing.push('First Name');
    if (!profile.lastName) missing.push('Last Name');
    // ... etc
    
    return missing;
  }
}
```

### 5.2 Email Monitor Service
```typescript
// lib/services/email-monitor-service.ts
export class EmailMonitorService {
  // Poll user's forwarding inbox
  async pollInbox(userId: string): Promise<void> {
    // 1. Fetch new emails from forwarding address
    const newEmails = await this.fetchNewEmails(userId);
    
    // 2. Parse each email
    for (const email of newEmails) {
      const parsed = await this.parseEmail(email);
      
      // 3. Match to removal record
      const removalRecord = await this.matchToRemovalRecord(
        userId,
        parsed.fromDomain,
        parsed.subject
      );
      
      // 4. Store in database
      await prisma.emailMessage.create({
        data: {
          userId,
          removalRecordId: removalRecord?.id,
          messageId: parsed.messageId,
          subject: parsed.subject,
          fromAddress: parsed.from,
          toAddress: parsed.to,
          receivedAt: parsed.date,
          bodyText: parsed.text,
          bodyHtml: parsed.html,
          responseCategory: parsed.category,
          extractedActions: parsed.actions,
        },
      });
      
      // 5. Update removal record status
      if (removalRecord) {
        await this.updateRemovalStatus(removalRecord.id, parsed.category);
      }
      
      // 6. Create notification if action needed
      if (parsed.category === 'needs_action') {
        await this.createNotification(userId, removalRecord);
      }
    }
  }
  
  private async matchToRemovalRecord(
    userId: string,
    fromDomain: string,
    subject: string
  ): Promise<BrokerRemovalRecord | null> {
    // Fuzzy match on broker domain
    const brokers = await prisma.dataBroker.findMany({
      where: {
        OR: [
          { contactEmail: { contains: fromDomain } },
          { removalUrl: { contains: fromDomain } },
        ],
      },
    });
    
    if (brokers.length === 0) return null;
    
    // Find removal record for this user and broker
    return await prisma.brokerRemovalRecord.findFirst({
      where: {
        userId,
        brokerId: { in: brokers.map(b => b.id) },
        status: { in: ['sent', 'pending'] },
      },
      orderBy: { requestSentAt: 'desc' },
    });
  }
}
```

### 5.3 Email Parser Service
```typescript
// lib/services/email-parser-service.ts
export class EmailParserService {
  parseResponse(emailBody: string): {
    category: ResponseCategory;
    actions: Array<{
      type: ActionType;
      description: string;
      url?: string;
    }>;
  } {
    const body = emailBody.toLowerCase();
    
    // Detection patterns
    const patterns = {
      confirmed: [
        'removed', 'deleted', 'erasure complete',
        'no longer in our system', 'successfully removed'
      ],
      needsAction: [
        'please confirm', 'click here', 'verify your identity',
        'additional information required'
      ],
      requiresId: [
        'government id', 'photo id', 'driver license',
        'passport', 'identity verification'
      ],
      requiresForm: [
        'fill out', 'complete the form', 'submit request',
        'online form'
      ],
      rejected: [
        'cannot process', 'unable to verify', 'denied',
        'no record found', 'not in our database'
      ],
    };
    
    // Determine category
    let category: ResponseCategory = 'needs_action';
    
    if (patterns.confirmed.some(p => body.includes(p))) {
      category = 'auto_removed';
    } else if (patterns.requiresId.some(p => body.includes(p))) {
      category = 'requires_id';
    } else if (patterns.requiresForm.some(p => body.includes(p))) {
      category = 'requires_form';
    } else if (patterns.rejected.some(p => body.includes(p))) {
      category = 'rejected';
    }
    
    // Extract actions
    const actions = this.extractActions(emailBody, category);
    
    return { category, actions };
  }
  
  private extractActions(body: string, category: ResponseCategory) {
    const actions = [];
    
    // Extract URLs
    const urlRegex = /https?:\/\/[^\s<>"]+/g;
    const urls = body.match(urlRegex) || [];
    
    if (category === 'requires_form' && urls.length > 0) {
      actions.push({
        type: 'web_form',
        description: 'Complete online form',
        url: urls[0],
      });
    }
    
    if (category === 'requires_id') {
      actions.push({
        type: 'id_verification',
        description: 'Upload government-issued ID',
      });
    }
    
    if (category === 'needs_action' && urls.length > 0) {
      actions.push({
        type: 'confirmation_link',
        description: 'Click confirmation link',
        url: urls[0],
      });
    }
    
    return actions;
  }
}
```

## 6. Frontend Components

### 6.1 Dashboard Layout (Sidebar Navigation)
```typescript
// app/dashboard/layout.tsx
export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex h-screen bg-[#404040]">
      {/* Left Sidebar */}
      <aside className="w-64 bg-[#353535] border-r border-zinc-700 flex flex-col">
        {/* Logo/Brand */}
        <div className="p-6 border-b border-zinc-700">
          <h1 className="text-xl font-bold text-white">Redactr</h1>
        </div>
        
        {/* Navigation */}
        <nav className="flex-1 p-4 space-y-2">
          <NavItem href="/dashboard" icon={<HomeIcon />}>
            Overview
          </NavItem>
          <NavItem href="/dashboard/profile" icon={<UserIcon />}>
            My Profile
          </NavItem>
          <NavItem href="/dashboard/removals" icon={<ShieldIcon />}>
            Removals
          </NavItem>
          <NavItem href="/dashboard/inbox" icon={<InboxIcon />}>
            Inbox
            <Badge count={unreadCount} />
          </NavItem>
          <NavItem href="/dashboard/brokers" icon={<DatabaseIcon />}>
            Brokers
          </NavItem>
          <NavItem href="/dashboard/settings" icon={<SettingsIcon />}>
            Settings
          </NavItem>
        </nav>
        
        {/* Bottom Section - Subscription */}
        <div className="p-4 border-t border-zinc-700">
          <SubscriptionCard tier="FREE" />
          <button className="w-full mt-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
            Upgrade
          </button>
        </div>
      </aside>
      
      {/* Main Content Area */}
      <main className="flex-1 overflow-y-auto">
        {children}
      </main>
    </div>
  );
}

// app/dashboard/page.tsx - Overview
export default async function DashboardOverview() {
  const { userId } = await auth();
  const profile = await getProfile(userId);
  const stats = await getDashboardStats(userId);
  
  // Force profile creation if not exists
  if (!profile) {
    return <ProfileOnboarding />;
  }
  
  return (
    <div className="p-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-white">Dashboard</h1>
        <p className="text-gray-300 mt-2">Welcome back! Here's your privacy status.</p>
      </div>
      
      {/* Stats Grid - Square Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <StatCard
          title="Total Removals"
          value={stats.removals.total}
          icon={<ShieldIcon />}
          color="blue"
        />
        <StatCard
          title="Completed"
          value={stats.removals.completed}
          icon={<CheckIcon />}
          color="green"
        />
        <StatCard
          title="In Progress"
          value={stats.removals.pending}
          icon={<ClockIcon />}
          color="yellow"
        />
        <StatCard
          title="Action Needed"
          value={stats.removals.needsAction}
          icon={<AlertIcon />}
          color="red"
        />
      </div>
      
      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column - 2/3 width */}
        <div className="lg:col-span-2 space-y-6">
          <RemovalProgressChart data={stats.removals} />
          <RecentActivityFeed userId={userId} />
        </div>
        
        {/* Right Column - 1/3 width */}
        <div className="space-y-6">
          <ProfileCompletenessCard profile={profile} />
          <ActionsRequiredCard userId={userId} />
          <InboxPreviewCard userId={userId} />
        </div>
      </div>
    </div>
  );
}
```

### 6.2 Profile Onboarding (First-Time Flow)
```typescript
// components/ProfileOnboarding.tsx
'use client';

export function ProfileOnboarding() {
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({});
  
  return (
    <div className="min-h-screen flex items-center justify-center p-8">
      <div className="max-w-2xl w-full">
        {/* Progress Steps */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <StepIndicator active={step >= 1} completed={step > 1}>1</StepIndicator>
            <div className="flex-1 h-1 bg-zinc-700 mx-2">
              <div className={`h-full bg-blue-600 transition-all ${step > 1 ? 'w-full' : 'w-0'}`} />
            </div>
            <StepIndicator active={step >= 2} completed={step > 2}>2</StepIndicator>
            <div className="flex-1 h-1 bg-zinc-700 mx-2">
              <div className={`h-full bg-blue-600 transition-all ${step > 2 ? 'w-full' : 'w-0'}`} />
            </div>
            <StepIndicator active={step >= 3} completed={step > 3}>3</StepIndicator>
          </div>
          <div className="flex justify-between text-sm text-gray-400">
            <span>Basic Info</span>
            <span>Address</span>
            <span>Review</span>
          </div>
        </div>
        
        {/* Step Content */}
        <div className="bg-[#4a4a4a] rounded-lg p-8 border border-zinc-600">
          {step === 1 && <BasicInfoStep data={formData} onChange={setFormData} />}
          {step === 2 && <AddressStep data={formData} onChange={setFormData} />}
          {step === 3 && <ReviewStep data={formData} onSubmit={handleSubmit} />}
          
          {/* Navigation */}
          <div className="flex justify-between mt-8">
            {step > 1 && (
              <button
                onClick={() => setStep(step - 1)}
                className="px-6 py-2 bg-zinc-700 text-white rounded-lg hover:bg-zinc-600"
              >
                Back
              </button>
            )}
            <button
              onClick={() => step < 3 ? setStep(step + 1) : handleSubmit()}
              className="ml-auto px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
            >
              {step < 3 ? 'Next' : 'Complete Profile'}
            </button>
          </div>
        </div>
        
        {/* Why We Need This */}
        <div className="mt-6 text-center text-sm text-gray-400">
          <p>🔒 All information is encrypted with AES-256 before storage</p>
        </div>
      </div>
    </div>
  );
}
```

### 6.3 Dashboard Navigation Component
```typescript
// components/NavItem.tsx
'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

export function NavItem({ 
  href, 
  icon, 
  children 
}: { 
  href: string; 
  icon: React.ReactNode; 
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const isActive = pathname === href || pathname.startsWith(href + '/');
  
  return (
    <Link
      href={href}
      className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
        isActive
          ? 'bg-blue-600 text-white'
          : 'text-gray-300 hover:bg-[#404040] hover:text-white'
      }`}
    >
      <span className="w-5 h-5">{icon}</span>
      <span className="font-medium">{children}</span>
    </Link>
  );
}
```

### 6.4 Stat Card Component (Square Design)
```typescript
// components/StatCard.tsx
export function StatCard({
  title,
  value,
  icon,
  color = 'blue',
  trend,
}: {
  title: string;
  value: number;
  icon: React.ReactNode;
  color?: 'blue' | 'green' | 'yellow' | 'red';
  trend?: { value: number; direction: 'up' | 'down' };
}) {
  const colorClasses = {
    blue: 'bg-blue-600/20 text-blue-400 border-blue-600/50',
    green: 'bg-green-600/20 text-green-400 border-green-600/50',
    yellow: 'bg-yellow-600/20 text-yellow-400 border-yellow-600/50',
    red: 'bg-red-600/20 text-red-400 border-red-600/50',
  };
  
  return (
    <div className={`rounded-lg p-6 border ${colorClasses[color]}`}>
      <div className="flex items-center justify-between mb-4">
        <span className="text-sm font-medium text-gray-300">{title}</span>
        <div className="w-10 h-10 rounded-lg bg-[#4a4a4a] flex items-center justify-center">
          {icon}
        </div>
      </div>
      <div className="text-3xl font-bold text-white mb-2">{value}</div>
      {trend && (
        <div className={`text-sm ${trend.direction === 'up' ? 'text-green-400' : 'text-red-400'}`}>
          {trend.direction === 'up' ? '↑' : '↓'} {trend.value}% from last month
        </div>
      )}
    </div>
  );
}
```

### 6.5 Profile Form Component (Updated)
```typescript
// app/dashboard/profile/page.tsx
export default async function ProfilePage() {
  const { userId } = await auth();
  const profile = await getProfile(userId);
  
  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-white">My Profile</h1>
        <p className="text-gray-300 mt-2">Manage your personal information for removal requests</p>
      </div>
      
      <div className="max-w-4xl">
        {/* Completeness Bar */}
        <div className="bg-[#4a4a4a] rounded-lg p-6 border border-zinc-600 mb-6">
          <div className="flex items-center justify-between mb-2">
            <span className="text-white font-medium">Profile Completeness</span>
            <span className="text-blue-400 font-bold">{profile.completenessScore}%</span>
          </div>
          <div className="w-full h-2 bg-zinc-700 rounded-full overflow-hidden">
            <div 
              className="h-full bg-blue-600 transition-all duration-500"
              style={{ width: `${profile.completenessScore}%` }}
            />
          </div>
          <p className="text-sm text-gray-400 mt-2">
            More complete profiles get better results from brokers
          </p>
        </div>
        
        {/* Profile Form */}
        <ProfileForm initialData={profile} />
      </div>
    </div>
  );
}
```

## 7. Performance Optimizations

### 7.1 Caching Strategy
- Cache dashboard stats for 5 minutes
- Cache broker list indefinitely (rarely changes)
- Cache user profile for 1 hour
- Invalidate cache on profile update

### 7.2 Database Indexing
```sql
-- Critical indexes for performance
CREATE INDEX idx_removal_record_user_status ON BrokerRemovalRecord(userId, status);
CREATE INDEX idx_email_message_user_unread ON EmailMessage(userId, isRead);
CREATE INDEX idx_email_message_received ON EmailMessage(receivedAt DESC);
```

### 7.3 Pagination
- Inbox: 50 emails per page
- Removal records: 100 per page
- Activity feed: 20 items per page

## 8. Testing Strategy

### 8.1 Unit Tests
- Encryption/decryption service
- Profile completeness calculation
- Email parsing logic
- Response categorization

### 8.2 Integration Tests
- Profile save/retrieve flow
- Email monitoring and matching
- Dashboard stats calculation
- API endpoint responses

### 8.3 Security Tests
- Encryption key derivation
- Unauthorized access attempts
- SQL injection prevention
- XSS prevention in email display

## 9. Deployment Considerations

### 9.1 Environment Variables
```env
# Encryption
ENCRYPTION_MASTER_KEY=<256-bit-random-key>

# Email Monitoring
EMAIL_FORWARDING_DOMAIN=responses.redactr.com
EMAIL_POLL_INTERVAL_MINUTES=5

# Database
DATABASE_URL=postgresql://...

# Clerk
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=...
CLERK_SECRET_KEY=...
```

### 9.2 Background Jobs
- Email polling: Every 5 minutes
- Profile completeness recalculation: On profile update
- Removal status updates: On email received
- Notification cleanup: Daily

## 10. Future Enhancements (v2)

1. **OAuth Email Integration** - Gmail/Outlook direct access
2. **Real-time WebSocket Updates** - Live dashboard updates
3. **Mobile Push Notifications** - Instant broker response alerts
4. **Bulk Operations** - Select multiple brokers for actions
5. **Advanced Analytics** - Charts, trends, success rates
6. **Family Profiles** - Manage multiple family members
7. **Automated Follow-ups** - Resend if no response after X days
8. **AI-Powered Response Parsing** - Better categorization with ML

---

**Document Version**: 1.0  
**Last Updated**: February 17, 2026  
**Status**: Ready for Implementation
