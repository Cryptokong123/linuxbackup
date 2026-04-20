# Design Document: Docubase Platform

## Overview

Docubase is a modern, multi-tenant documentation platform built with a scalable microservices architecture. The system uses Next.js for the frontend, Node.js microservices for the backend, PostgreSQL for relational data, Redis for caching and real-time features, and Elasticsearch for search. The platform integrates with Stripe for billing, GitHub for content synchronization, and uses a CDN for global content delivery.

The architecture prioritizes:
- **Scalability**: Horizontal scaling for all services
- **Real-time collaboration**: WebSocket-based live editing
- **Multi-tenancy**: Isolated data per organization with shared infrastructure
- **Security**: End-to-end encryption, role-based access control
- **Performance**: Sub-500ms search, CDN-cached documentation delivery

## Architecture

### High-Level Architecture

```mermaid
graph TB
    subgraph "Client Layer"
        Web[Web Application - Next.js]
        Mobile[Mobile-Responsive UI]
    end
    
    subgraph "CDN Layer"
        CDN[CloudFlare CDN]
        SSL[SSL/TLS Termination]
    end
    
    subgraph "API Gateway"
        Gateway[API Gateway - Kong]
        RateLimit[Rate Limiter]
        Auth[Auth Middleware]
    end
    
    subgraph "Application Services"
        AuthSvc[Auth Service]
        DocSvc[Documentation Service]
        CollabSvc[Collaboration Service]
        SearchSvc[Search Service]
        BillingSvc[Billing Service]
        AnalyticsSvc[Analytics Service]
        ExportSvc[Export Service]
        GitHubSvc[GitHub Sync Service]
    end
    
    subgraph "Data Layer"
        PG[(PostgreSQL)]
        Redis[(Redis)]
        ES[(Elasticsearch)]
        S3[(S3 Storage)]
    end
    
    subgraph "External Services"
        Stripe[Stripe API]
        GitHub[GitHub API]
        Email[Email Service - SendGrid]
    end
    
    Web --> CDN
    Mobile --> CDN
    CDN --> Gateway
    Gateway --> RateLimit
    RateLimit --> Auth
    Auth --> AuthSvc
    Auth --> DocSvc
    Auth --> CollabSvc
    Auth --> SearchSvc
    Auth --> BillingSvc
    Auth --> AnalyticsSvc
    Auth --> ExportSvc
    Auth --> GitHubSvc
    
    AuthSvc --> PG
    AuthSvc --> Redis
    DocSvc --> PG
    DocSvc --> Redis
    DocSvc --> S3
    CollabSvc --> Redis
    SearchSvc --> ES
    BillingSvc --> PG
    BillingSvc --> Stripe
    AnalyticsSvc --> PG
    AnalyticsSvc --> Redis
    ExportSvc --> S3
    GitHubSvc --> GitHub
    GitHubSvc --> DocSvc
```

### Technology Stack

**Frontend:**
- Next.js 14 (App Router) - Server-side rendering, static generation
- React 18 - UI components
- TailwindCSS - Styling
- Tiptap - Rich text editor with markdown support
- Socket.io-client - Real-time collaboration
- React Query - Data fetching and caching

**Backend:**
- Node.js 20 - Runtime
- Express.js - HTTP framework
- Socket.io - WebSocket server for real-time features
- Prisma - Database ORM
- Bull - Job queue for background tasks
- JWT - Authentication tokens

**Data Storage:**
- PostgreSQL 15 - Primary database (users, projects, pages, subscriptions)
- Redis 7 - Caching, session storage, pub/sub for real-time
- Elasticsearch 8 - Full-text search
- S3-compatible storage - Images, exports, backups

**Infrastructure:**
- Docker - Containerization
- Kubernetes - Orchestration
- CloudFlare - CDN and DDoS protection
- Kong - API Gateway
- Prometheus + Grafana - Monitoring
- Sentry - Error tracking

## Components and Interfaces

### 1. Authentication Service

**Responsibilities:**
- User registration and login
- Password hashing (bcrypt, 12 rounds)
- JWT token generation and validation
- Session management
- SSO integration (SAML, Google Workspace)
- Password reset workflow

**API Endpoints:**
```typescript
POST   /api/auth/register
POST   /api/auth/login
POST   /api/auth/logout
POST   /api/auth/refresh
POST   /api/auth/forgot-password
POST   /api/auth/reset-password
POST   /api/auth/sso/saml/configure
GET    /api/auth/sso/saml/metadata
POST   /api/auth/sso/google/configure
```

**Database Schema:**
```sql
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255),
  name VARCHAR(255),
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  last_login_at TIMESTAMP,
  email_verified BOOLEAN DEFAULT FALSE,
  sso_provider VARCHAR(50),
  sso_id VARCHAR(255)
);

CREATE TABLE sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  token_hash VARCHAR(255) NOT NULL,
  expires_at TIMESTAMP NOT NULL,
  created_at TIMESTAMP DEFAULT NOW(),
  ip_address INET,
  user_agent TEXT
);

CREATE TABLE sso_configurations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID REFERENCES organizations(id) ON DELETE CASCADE,
  provider VARCHAR(50) NOT NULL,
  metadata JSONB NOT NULL,
  enabled BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT NOW()
);
```

### 2. Documentation Service

**Responsibilities:**
- Project CRUD operations
- Page CRUD operations
- Content versioning
- Visibility control (public/private)
- Password protection
- Usage limit enforcement
- Custom domain management

**API Endpoints:**
```typescript
// Projects
POST   /api/projects
GET    /api/projects
GET    /api/projects/:id
PUT    /api/projects/:id
DELETE /api/projects/:id
POST   /api/projects/:id/password
DELETE /api/projects/:id/password

// Pages
POST   /api/projects/:projectId/pages
GET    /api/projects/:projectId/pages
GET    /api/projects/:projectId/pages/:pageId
PUT    /api/projects/:projectId/pages/:pageId
DELETE /api/projects/:projectId/pages/:pageId
GET    /api/projects/:projectId/pages/:pageId/versions
POST   /api/projects/:projectId/pages/:pageId/restore/:versionId

// Versions
POST   /api/projects/:projectId/versions
GET    /api/projects/:projectId/versions
PUT    /api/projects/:projectId/versions/:versionId/default

// Custom Domains
POST   /api/projects/:projectId/domain
DELETE /api/projects/:projectId/domain
GET    /api/projects/:projectId/domain/verify
```

**Database Schema:**
```sql
CREATE TABLE organizations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(255) NOT NULL,
  subscription_tier VARCHAR(20) NOT NULL DEFAULT 'FREE',
  subscription_status VARCHAR(20) NOT NULL DEFAULT 'active',
  stripe_customer_id VARCHAR(255),
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE projects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID REFERENCES organizations(id) ON DELETE CASCADE,
  name VARCHAR(255) NOT NULL,
  slug VARCHAR(255) NOT NULL,
  visibility VARCHAR(20) NOT NULL DEFAULT 'public',
  password_hash VARCHAR(255),
  custom_domain VARCHAR(255),
  domain_verified BOOLEAN DEFAULT FALSE,
  branding_enabled BOOLEAN DEFAULT TRUE,
  custom_css TEXT,
  theme_config JSONB,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  UNIQUE(organization_id, slug)
);

CREATE TABLE project_versions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID REFERENCES projects(id) ON DELETE CASCADE,
  name VARCHAR(100) NOT NULL,
  slug VARCHAR(100) NOT NULL,
  is_default BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT NOW(),
  UNIQUE(project_id, slug)
);

CREATE TABLE pages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID REFERENCES projects(id) ON DELETE CASCADE,
  version_id UUID REFERENCES project_versions(id) ON DELETE CASCADE,
  title VARCHAR(500) NOT NULL,
  slug VARCHAR(500) NOT NULL,
  content TEXT NOT NULL,
  parent_id UUID REFERENCES pages(id) ON DELETE CASCADE,
  position INTEGER NOT NULL DEFAULT 0,
  created_by UUID REFERENCES users(id),
  updated_by UUID REFERENCES users(id),
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  UNIQUE(project_id, version_id, slug)
);

CREATE TABLE page_versions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  page_id UUID REFERENCES pages(id) ON DELETE CASCADE,
  content TEXT NOT NULL,
  created_by UUID REFERENCES users(id),
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE custom_domains (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID REFERENCES projects(id) ON DELETE CASCADE,
  domain VARCHAR(255) UNIQUE NOT NULL,
  verification_token VARCHAR(255) NOT NULL,
  verified BOOLEAN DEFAULT FALSE,
  ssl_status VARCHAR(50) DEFAULT 'pending',
  created_at TIMESTAMP DEFAULT NOW(),
  verified_at TIMESTAMP
);
```

### 3. Collaboration Service

**Responsibilities:**
- Real-time presence tracking
- Operational transformation for concurrent edits
- Cursor position broadcasting
- Change synchronization
- Conflict resolution

**WebSocket Events:**
```typescript
// Client -> Server
'join-page' { pageId: string, userId: string }
'leave-page' { pageId: string, userId: string }
'cursor-move' { pageId: string, position: number }
'content-change' { pageId: string, operation: Operation }

// Server -> Client
'user-joined' { userId: string, userName: string }
'user-left' { userId: string }
'cursor-update' { userId: string, position: number }
'content-update' { operation: Operation, userId: string }
'presence-list' { users: Array<{ id: string, name: string, cursor: number }> }
```

**Operation Format (Operational Transformation):**
```typescript
interface Operation {
  type: 'insert' | 'delete' | 'retain';
  position: number;
  content?: string;
  length?: number;
  timestamp: number;
  userId: string;
}
```

**Redis Data Structures:**
```
// Active users on a page
SET page:{pageId}:users -> [userId1, userId2, ...]

// User cursor positions
HASH page:{pageId}:cursors -> { userId1: position1, userId2: position2 }

// Pending operations queue
LIST page:{pageId}:operations -> [operation1, operation2, ...]
```

### 4. Search Service

**Responsibilities:**
- Index documentation content
- Execute search queries
- Rank results by relevance
- Filter by permissions
- Advanced search (PRO/ENTERPRISE)
- Search analytics

**API Endpoints:**
```typescript
POST   /api/search
GET    /api/search/suggestions
POST   /api/search/reindex/:projectId
GET    /api/search/analytics
```

**Elasticsearch Index Schema:**
```json
{
  "mappings": {
    "properties": {
      "page_id": { "type": "keyword" },
      "project_id": { "type": "keyword" },
      "version_id": { "type": "keyword" },
      "organization_id": { "type": "keyword" },
      "title": {
        "type": "text",
        "analyzer": "standard",
        "fields": {
          "keyword": { "type": "keyword" }
        }
      },
      "content": {
        "type": "text",
        "analyzer": "standard"
      },
      "slug": { "type": "keyword" },
      "visibility": { "type": "keyword" },
      "created_at": { "type": "date" },
      "updated_at": { "type": "date" },
      "author": { "type": "keyword" },
      "tags": { "type": "keyword" }
    }
  }
}
```

**Search Query Logic:**
```typescript
// Basic search (all tiers)
function basicSearch(query: string, userId: string) {
  return {
    bool: {
      must: [
        { multi_match: { query, fields: ['title^3', 'content'] } }
      ],
      filter: [
        {
          bool: {
            should: [
              { term: { visibility: 'public' } },
              { term: { organization_id: getUserOrganization(userId) } }
            ]
          }
        }
      ]
    }
  };
}

// Advanced search (PRO/ENTERPRISE)
function advancedSearch(params: SearchParams, userId: string) {
  const filters = [
    { term: { visibility: 'public' } },
    { term: { organization_id: getUserOrganization(userId) } }
  ];
  
  if (params.dateFrom) {
    filters.push({ range: { updated_at: { gte: params.dateFrom } } });
  }
  
  if (params.author) {
    filters.push({ term: { author: params.author } });
  }
  
  if (params.project) {
    filters.push({ term: { project_id: params.project } });
  }
  
  return { bool: { must: [...], filter: filters } };
}
```

### 5. Billing Service

**Responsibilities:**
- Subscription management
- Stripe integration
- Usage tracking
- Limit enforcement
- Invoice generation
- Upgrade/downgrade handling
- Proration calculations

**API Endpoints:**
```typescript
GET    /api/billing/subscription
POST   /api/billing/subscription/upgrade
POST   /api/billing/subscription/downgrade
POST   /api/billing/subscription/cancel
POST   /api/billing/payment-method
GET    /api/billing/invoices
GET    /api/billing/usage
POST   /api/billing/webhook/stripe
```

**Database Schema:**
```sql
CREATE TABLE subscriptions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID REFERENCES organizations(id) ON DELETE CASCADE,
  tier VARCHAR(20) NOT NULL,
  status VARCHAR(20) NOT NULL,
  stripe_subscription_id VARCHAR(255),
  stripe_customer_id VARCHAR(255),
  current_period_start TIMESTAMP,
  current_period_end TIMESTAMP,
  cancel_at_period_end BOOLEAN DEFAULT FALSE,
  billing_cycle VARCHAR(20) DEFAULT 'monthly',
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE usage_limits (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID REFERENCES organizations(id) ON DELETE CASCADE,
  tier VARCHAR(20) NOT NULL,
  projects_limit INTEGER,
  pages_limit INTEGER,
  team_members_limit INTEGER,
  current_projects INTEGER DEFAULT 0,
  current_pages INTEGER DEFAULT 0,
  current_team_members INTEGER DEFAULT 0,
  updated_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE invoices (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID REFERENCES organizations(id) ON DELETE CASCADE,
  stripe_invoice_id VARCHAR(255) UNIQUE,
  amount_due INTEGER NOT NULL,
  amount_paid INTEGER NOT NULL,
  currency VARCHAR(3) DEFAULT 'usd',
  status VARCHAR(20) NOT NULL,
  invoice_pdf_url TEXT,
  created_at TIMESTAMP DEFAULT NOW(),
  paid_at TIMESTAMP
);
```

**Pricing Logic:**
```typescript
const PRICING = {
  FREE: { base: 0, perUser: 0, projects: 1, pages: 5 },
  PLUS: { base: 499, perUser: 300, projects: 3, pages: -1 },
  PRO: { base: 999, perUser: 300, projects: -1, pages: -1 },
  ENTERPRISE: { base: 29900, perUser: 0, projects: -1, pages: -1 }
};

function calculateMonthlyPrice(tier: string, userCount: number): number {
  const config = PRICING[tier];
  return config.base + (config.perUser * userCount);
}

function calculateAnnualPrice(tier: string, userCount: number): number {
  const monthly = calculateMonthlyPrice(tier, userCount);
  const discount = tier === 'PLUS' ? 1000 : tier === 'PRO' ? 2000 : 0;
  return (monthly * 12) - discount;
}
```

### 6. Analytics Service

**Responsibilities:**
- Page view tracking
- User behavior analytics
- Search query analytics
- Traffic source tracking
- Geographic data
- Custom event tracking

**API Endpoints:**
```typescript
POST   /api/analytics/event
GET    /api/analytics/dashboard
GET    /api/analytics/pages/popular
GET    /api/analytics/search/queries
GET    /api/analytics/traffic/sources
GET    /api/analytics/users/geography
```

**Database Schema:**
```sql
CREATE TABLE analytics_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID REFERENCES organizations(id) ON DELETE CASCADE,
  project_id UUID REFERENCES projects(id) ON DELETE CASCADE,
  page_id UUID REFERENCES pages(id) ON DELETE SET NULL,
  event_type VARCHAR(50) NOT NULL,
  user_id UUID REFERENCES users(id) ON DELETE SET NULL,
  session_id VARCHAR(255),
  ip_address INET,
  user_agent TEXT,
  referrer TEXT,
  country VARCHAR(2),
  city VARCHAR(100),
  metadata JSONB,
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_analytics_org_created ON analytics_events(organization_id, created_at DESC);
CREATE INDEX idx_analytics_project_created ON analytics_events(project_id, created_at DESC);
CREATE INDEX idx_analytics_event_type ON analytics_events(event_type, created_at DESC);

-- Materialized view for fast dashboard queries
CREATE MATERIALIZED VIEW analytics_daily_summary AS
SELECT 
  organization_id,
  project_id,
  DATE(created_at) as date,
  COUNT(*) as total_events,
  COUNT(DISTINCT session_id) as unique_visitors,
  COUNT(DISTINCT page_id) as pages_viewed
FROM analytics_events
WHERE event_type = 'page_view'
GROUP BY organization_id, project_id, DATE(created_at);

CREATE INDEX idx_analytics_summary_org_date ON analytics_daily_summary(organization_id, date DESC);
```

### 7. Export Service

**Responsibilities:**
- PDF generation
- Markdown export
- Bulk export (ENTERPRISE)
- Export job queue management
- Asset bundling

**API Endpoints:**
```typescript
POST   /api/export/pdf/:projectId
POST   /api/export/markdown/:projectId
POST   /api/export/bulk
GET    /api/export/jobs/:jobId
GET    /api/export/download/:jobId
```

**PDF Generation Pipeline:**
```typescript
// Using Puppeteer for PDF generation
async function generatePDF(projectId: string, versionId: string): Promise<string> {
  // 1. Fetch all pages in order
  const pages = await fetchPagesInOrder(projectId, versionId);
  
  // 2. Generate HTML with styling
  const html = await renderPagesToHTML(pages, {
    includeTableOfContents: true,
    includePageNumbers: true,
    theme: await getProjectTheme(projectId)
  });
  
  // 3. Launch headless browser
  const browser = await puppeteer.launch();
  const page = await browser.newPage();
  
  // 4. Set content and wait for resources
  await page.setContent(html, { waitUntil: 'networkidle0' });
  
  // 5. Generate PDF
  const pdf = await page.pdf({
    format: 'A4',
    printBackground: true,
    margin: { top: '20mm', right: '15mm', bottom: '20mm', left: '15mm' }
  });
  
  await browser.close();
  
  // 6. Upload to S3
  const key = `exports/${projectId}/${Date.now()}.pdf`;
  await s3.upload(key, pdf);
  
  return key;
}
```

**Job Queue Schema:**
```sql
CREATE TABLE export_jobs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID REFERENCES organizations(id) ON DELETE CASCADE,
  project_id UUID REFERENCES projects(id) ON DELETE CASCADE,
  type VARCHAR(20) NOT NULL,
  status VARCHAR(20) NOT NULL DEFAULT 'pending',
  progress INTEGER DEFAULT 0,
  result_url TEXT,
  error_message TEXT,
  created_by UUID REFERENCES users(id),
  created_at TIMESTAMP DEFAULT NOW(),
  completed_at TIMESTAMP
);
```

### 8. GitHub Sync Service

**Responsibilities:**
- OAuth authentication with GitHub
- Repository webhook management
- File synchronization
- Markdown parsing
- Directory structure mapping
- Conflict resolution

**API Endpoints:**
```typescript
GET    /api/github/authorize
GET    /api/github/callback
POST   /api/github/connect/:projectId
DELETE /api/github/disconnect/:projectId
POST   /api/github/sync/:projectId
POST   /api/github/webhook
GET    /api/github/status/:projectId
```

**Database Schema:**
```sql
CREATE TABLE github_integrations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID REFERENCES projects(id) ON DELETE CASCADE,
  organization_id UUID REFERENCES organizations(id) ON DELETE CASCADE,
  github_repo_owner VARCHAR(255) NOT NULL,
  github_repo_name VARCHAR(255) NOT NULL,
  github_branch VARCHAR(255) DEFAULT 'main',
  github_path VARCHAR(500) DEFAULT '/',
  access_token_encrypted TEXT NOT NULL,
  webhook_id VARCHAR(255),
  webhook_secret VARCHAR(255),
  last_sync_at TIMESTAMP,
  last_sync_commit VARCHAR(40),
  sync_status VARCHAR(20) DEFAULT 'active',
  created_at TIMESTAMP DEFAULT NOW(),
  UNIQUE(project_id)
);

CREATE TABLE github_sync_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  integration_id UUID REFERENCES github_integrations(id) ON DELETE CASCADE,
  commit_sha VARCHAR(40) NOT NULL,
  files_added INTEGER DEFAULT 0,
  files_updated INTEGER DEFAULT 0,
  files_deleted INTEGER DEFAULT 0,
  status VARCHAR(20) NOT NULL,
  error_message TEXT,
  created_at TIMESTAMP DEFAULT NOW()
);
```

**Sync Algorithm:**
```typescript
async function syncFromGitHub(integrationId: string): Promise<void> {
  const integration = await getIntegration(integrationId);
  
  // 1. Fetch latest commit
  const latestCommit = await github.getLatestCommit(
    integration.github_repo_owner,
    integration.github_repo_name,
    integration.github_branch
  );
  
  // 2. Check if already synced
  if (latestCommit.sha === integration.last_sync_commit) {
    return;
  }
  
  // 3. Get changed files since last sync
  const changes = await github.compareCommits(
    integration.github_repo_owner,
    integration.github_repo_name,
    integration.last_sync_commit,
    latestCommit.sha
  );
  
  // 4. Process each changed file
  for (const file of changes.files) {
    if (!file.filename.endsWith('.md')) continue;
    
    const relativePath = file.filename.replace(integration.github_path, '');
    
    if (file.status === 'removed') {
      await deletePage(integration.project_id, relativePath);
    } else {
      const content = await github.getFileContent(
        integration.github_repo_owner,
        integration.github_repo_name,
        file.filename,
        latestCommit.sha
      );
      
      await upsertPage(integration.project_id, {
        slug: pathToSlug(relativePath),
        title: extractTitle(content),
        content: content
      });
    }
  }
  
  // 5. Update last sync
  await updateIntegration(integrationId, {
    last_sync_at: new Date(),
    last_sync_commit: latestCommit.sha
  });
}
```

### 9. Team Management Service

**Responsibilities:**
- Team member invitations
- Role assignment
- Permission enforcement
- Team member removal
- Invitation expiry

**API Endpoints:**
```typescript
POST   /api/teams/invite
GET    /api/teams/members
PUT    /api/teams/members/:userId/role
DELETE /api/teams/members/:userId
GET    /api/teams/invitations
POST   /api/teams/invitations/:token/accept
DELETE /api/teams/invitations/:id
```

**Database Schema:**
```sql
CREATE TABLE organization_members (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID REFERENCES organizations(id) ON DELETE CASCADE,
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  role VARCHAR(20) NOT NULL DEFAULT 'viewer',
  invited_by UUID REFERENCES users(id),
  joined_at TIMESTAMP DEFAULT NOW(),
  UNIQUE(organization_id, user_id)
);

CREATE TABLE invitations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID REFERENCES organizations(id) ON DELETE CASCADE,
  email VARCHAR(255) NOT NULL,
  role VARCHAR(20) NOT NULL DEFAULT 'viewer',
  token VARCHAR(255) UNIQUE NOT NULL,
  invited_by UUID REFERENCES users(id),
  expires_at TIMESTAMP NOT NULL,
  accepted_at TIMESTAMP,
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_invitations_token ON invitations(token) WHERE accepted_at IS NULL;
CREATE INDEX idx_invitations_expires ON invitations(expires_at) WHERE accepted_at IS NULL;
```

**Permission Matrix:**
```typescript
const PERMISSIONS = {
  owner: {
    projects: ['create', 'read', 'update', 'delete'],
    pages: ['create', 'read', 'update', 'delete'],
    team: ['invite', 'remove', 'change_role'],
    billing: ['view', 'update'],
    settings: ['view', 'update']
  },
  editor: {
    projects: ['read', 'update'],
    pages: ['create', 'read', 'update', 'delete'],
    team: ['view'],
    billing: [],
    settings: ['view']
  },
  viewer: {
    projects: ['read'],
    pages: ['read'],
    team: ['view'],
    billing: [],
    settings: ['view']
  }
};

function hasPermission(
  role: string,
  resource: string,
  action: string
): boolean {
  return PERMISSIONS[role]?.[resource]?.includes(action) ?? false;
}
```

## Data Models

### Core Entity Relationships

```mermaid
erDiagram
    USERS ||--o{ ORGANIZATION_MEMBERS : "belongs to"
    ORGANIZATIONS ||--o{ ORGANIZATION_MEMBERS : "has"
    ORGANIZATIONS ||--|| SUBSCRIPTIONS : "has"
    ORGANIZATIONS ||--o{ PROJECTS : "owns"
    ORGANIZATIONS ||--|| USAGE_LIMITS : "has"
    PROJECTS ||--o{ PROJECT_VERSIONS : "has"
    PROJECTS ||--o| GITHUB_INTEGRATIONS : "syncs with"
    PROJECTS ||--o| CUSTOM_DOMAINS : "uses"
    PROJECT_VERSIONS ||--o{ PAGES : "contains"
    PAGES ||--o{ PAGE_VERSIONS : "has history"
    PAGES ||--o{ PAGES : "parent-child"
    ORGANIZATIONS ||--o{ ANALYTICS_EVENTS : "tracks"
    PROJECTS ||--o{ ANALYTICS_EVENTS : "tracks"
    ORGANIZATIONS ||--o{ EXPORT_JOBS : "requests"
    ORGANIZATIONS ||--o{ INVOICES : "receives"
    
    USERS {
        uuid id PK
        string email
        string password_hash
        string name
        timestamp created_at
    }
    
    ORGANIZATIONS {
        uuid id PK
        string name
        string subscription_tier
        string stripe_customer_id
    }
    
    PROJECTS {
        uuid id PK
        uuid organization_id FK
        string name
        string slug
        string visibility
        string custom_domain
    }
    
    PAGES {
        uuid id PK
        uuid project_id FK
        uuid version_id FK
        string title
        string slug
        text content
        uuid parent_id FK
    }
```

### API Reference Auto-Generation Data Model

```sql
CREATE TABLE api_specifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID REFERENCES projects(id) ON DELETE CASCADE,
  version_id UUID REFERENCES project_versions(id) ON DELETE CASCADE,
  spec_type VARCHAR(20) NOT NULL, -- 'openapi', 'swagger'
  spec_version VARCHAR(10) NOT NULL,
  spec_content JSONB NOT NULL,
  source_url TEXT,
  last_updated TIMESTAMP DEFAULT NOW(),
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE api_endpoints (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  specification_id UUID REFERENCES api_specifications(id) ON DELETE CASCADE,
  page_id UUID REFERENCES pages(id) ON DELETE CASCADE,
  method VARCHAR(10) NOT NULL,
  path TEXT NOT NULL,
  summary TEXT,
  description TEXT,
  parameters JSONB,
  request_body JSONB,
  responses JSONB,
  created_at TIMESTAMP DEFAULT NOW()
);
```

### Suggested Edits Data Model

```sql
CREATE TABLE suggested_edits (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  page_id UUID REFERENCES pages(id) ON DELETE CASCADE,
  suggested_by_email VARCHAR(255),
  suggested_by_name VARCHAR(255),
  original_content TEXT NOT NULL,
  suggested_content TEXT NOT NULL,
  comment TEXT,
  status VARCHAR(20) NOT NULL DEFAULT 'pending',
  reviewed_by UUID REFERENCES users(id),
  reviewed_at TIMESTAMP,
  review_comment TEXT,
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_suggested_edits_page_status ON suggested_edits(page_id, status);
```

## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system—essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

