# Privacy Remover SaaS

A comprehensive data broker removal service built on Next.js 16, helping users reclaim their digital privacy by automating removal requests to 750+ data brokers.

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

### Prerequisites

- Node.js 20+
- Docker (for local PostgreSQL)
- npm or yarn

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd privacy-remover
```

2. Install dependencies:
```bash
npm install
```

3. Set up environment variables:
```bash
cp .env.example .env
# Edit .env with your configuration
```

4. Start the database:
```bash
docker compose up -d postgres
```

5. Run database migrations:
```bash
npx prisma migrate dev
```

6. Import broker data:
```bash
# Import main Eraser broker database (764 brokers)
npx tsx scripts/import-brokers.ts

# Import additional UK/EU/US brokers (49 brokers)
npx tsx scripts/import-additional-brokers.ts
```

7. Start the development server:
```bash
npm run dev
```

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
