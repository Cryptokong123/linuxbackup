# Privacy Remover SaaS

A comprehensive data broker removal service built on Next.js 16, helping users reclaim their digital privacy by automating removal requests to 860+ data brokers across the US, UK, and EU.

## Current Status

✅ **Foundation Complete** - Database, broker imports, and email templates ready
- 861 data brokers with 100% email coverage
- GDPR, CCPA, and generic templates implemented
- Regional support: US (793), EU (50), UK (18)

See [PROGRESS-SUMMARY.md](docs/PROGRESS-SUMMARY.md) for detailed status.

## Features

- 🔒 Privacy-first architecture with AES-256-GCM encryption
- 📧 Automated removal requests to 750+ data brokers
- 🌍 Support for GDPR (EU), CCPA (California), and generic templates
- 📊 Real-time progress tracking and analytics
- 🔄 Automated re-scans based on subscription tier
- 💳 Stripe-powered subscription management

## Tech Stack

- **Frontend**: Next.js 16, React 19, TypeScript, Tailwind CSS, shadcn/ui
- **Backend**: Next.js API Routes, Prisma ORM, PostgreSQL
- **Authentication**: Clerk
- **Payments**: Stripe
- **Email**: AWS SES
- **Hosting**: Vercel

## Getting Started

**Quick Start**: See [QUICKSTART.md](QUICKSTART.md) for a 5-minute setup guide.

**Next Steps**: See [NEXT-STEPS.md](NEXT-STEPS.md) for what to do after setup.

### Prerequisites

- Node.js 20+
- Docker (for local PostgreSQL)
- npm or yarn
- Clerk account (free) - [Sign up here](https://clerk.com)

### Quick Start

1. **Clone and install:**
```bash
git clone <repository-url>
cd privacy-remover
npm install
```

2. **Set up environment:**
```bash
# Copy database config
cp .env.example .env

# Copy Clerk config (you'll add your keys here)
cp .env.local.example .env.local
```

3. **Start database:**
```bash
docker compose up -d postgres
```

4. **Run migrations and import brokers:**
```bash
npx prisma migrate dev
npx tsx scripts/import-brokers.ts
npx tsx scripts/import-additional-brokers.ts
```

5. **Set up Clerk authentication:**
   - Follow the guide in [docs/CLERK-SETUP.md](docs/CLERK-SETUP.md)
   - Get your API keys from [Clerk Dashboard](https://dashboard.clerk.com/last-active?path=api-keys)
   - Add keys to `.env.local` (not `.env`)
   - Start webhook forwarding: `clerk listen --forward-url http://localhost:3000/api/webhooks/clerk`

6. **Start development server:**
```bash
npm run dev
```

Visit `http://localhost:3000` to see the app!

### First Steps After Setup

1. Create an account at `/sign-up`
2. View the dashboard at `/dashboard`
3. See broker statistics
4. (Coming soon) Create your privacy profile

## Current Features

✅ **Authentication**
- Sign up / Sign in with Clerk
- Protected routes
- User sync to database

✅ **Broker Database**
- 861 brokers with 100% email coverage
- US (793), EU (50), UK (18) coverage
- GDPR, CCPA, and generic templates

✅ **Dashboard**
- Broker statistics by region
- Quick action buttons
- User-friendly interface

## Coming Soon

- 🔄 Privacy profile creation
- 🔄 Automated removal requests
- 🔄 Email response monitoring
- 🔄 Subscription tiers (Stripe)
- 🔄 Re-scan automation
- 🔄 Analytics & reporting

## Project Structure

```
privacy-remover/
├── app/                    # Next.js app directory
├── docs/                   # Documentation
│   ├── design.md          # System design document
│   ├── requirements.md    # Requirements specification
│   └── tasks.md           # Development tasks
├── lib/                    # Shared libraries
│   ├── services/          # Business logic services
│   ├── templates/         # Email templates (GDPR, CCPA, Generic)
│   └── prisma.ts          # Prisma client
├── prisma/                # Database schema and migrations
├── scripts/               # Utility scripts
├── eraser-fork/           # Eraser project integration
└── public/                # Static assets
```

## Documentation

- [Requirements](docs/requirements.md) - Detailed requirements specification
- [Design](docs/design.md) - System architecture and design decisions
- [Tasks](docs/tasks.md) - Development progress tracker
- [Attribution](ATTRIBUTION.md) - Third-party licenses and credits

## Development

### Database Management

```bash
# Create a new migration
npx prisma migrate dev --name migration_name

# Generate Prisma client
npx prisma generate

# Open Prisma Studio
npx prisma studio
```

### Scripts

```bash
# Import brokers from Eraser database
npx tsx scripts/import-brokers.ts

# Test Eraser integration
npx tsx scripts/test-eraser-integration.ts
```

## Email Templates

The project includes three email templates for different jurisdictions:

- **GDPR** (`lib/templates/gdpr.tmpl`) - For EU/UK brokers, invokes Article 17 "Right to Erasure"
- **CCPA** (`lib/templates/ccpa.tmpl`) - For California brokers, invokes CCPA/CPRA rights
- **Generic** (`lib/templates/generic.tmpl`) - For other regions, references multiple privacy laws

## License

[Your License Here]

## Acknowledgments

This project uses data and templates from the [Eraser](https://github.com/digisamroc/eraser) project (MIT License). See [ATTRIBUTION.md](ATTRIBUTION.md) for details.
