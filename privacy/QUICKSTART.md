# Privacy Remover - Quick Start Guide

Get up and running in 5 minutes!

## Prerequisites

- Node.js 20+
- Docker (for PostgreSQL)
- Clerk account (free) - [Sign up here](https://clerk.com)

## Setup Steps

### 1. Install Dependencies

```bash
npm install
```

### 2. Start Database

```bash
docker compose up -d postgres
```

### 3. Set Up Environment

```bash
# Copy database config
cp .env.example .env

# Copy Clerk config template
cp .env.local.example .env.local
```

### 4. Get Clerk API Keys

1. Go to [Clerk Dashboard - API Keys](https://dashboard.clerk.com/last-active?path=api-keys)
2. Copy your **Publishable Key** (starts with `pk_test_`)
3. Copy your **Secret Key** (starts with `sk_test_`)
4. Add them to `.env.local`:

```bash
# .env.local
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_your_key_here
CLERK_SECRET_KEY=sk_test_your_key_here
```

### 5. Run Database Migrations

```bash
npx prisma migrate dev
```

### 6. Import Broker Data

```bash
# Import 764 brokers from Eraser database
npx tsx scripts/import-brokers.ts

# Import 97 additional EU/UK brokers
npx tsx scripts/import-additional-brokers.ts
```

You should see: **861 total brokers imported**

### 7. Set Up Webhooks (Local Development)

In a new terminal:

```bash
# Install Clerk CLI (one time)
npm install -g @clerk/clerk-cli

# Start webhook forwarding
clerk listen --forward-url http://localhost:3000/api/webhooks/clerk
```

Copy the webhook secret and add to `.env.local`:

```bash
CLERK_WEBHOOK_SECRET=whsec_your_secret_here
```

### 8. Start Development Server

```bash
npm run dev
```

### 9. Test It Out!

1. Visit `http://localhost:3000`
2. Click "Sign Up" in the header
3. Create an account
4. You'll be redirected to `/dashboard`
5. See broker statistics: 861 brokers (US: 793, EU: 50, UK: 18)

### 10. Verify Database

```bash
npx prisma studio
```

Check that your user was created in the `User` table.

## What You Get

✅ **Authentication**: Sign up, sign in, protected routes
✅ **Database**: PostgreSQL with 861 data brokers
✅ **Templates**: GDPR, CCPA, and generic email templates
✅ **Dashboard**: View broker statistics by region
✅ **User Sync**: Automatic user creation via webhooks

## Next Steps

- Create privacy profile UI
- Build broker selection interface
- Integrate AWS SES for email sending
- Add subscription tiers with Stripe

## Troubleshooting

### Database won't start
```bash
docker compose down
docker compose up -d postgres
```

### Users not syncing
- Make sure webhook forwarding is running
- Check `CLERK_WEBHOOK_SECRET` is in `.env.local`
- Restart dev server

### Authentication not working
- Verify keys are in `.env.local` (not `.env`)
- Restart dev server after changing `.env.local`
- Clear browser cookies

## Need Help?

- [Full Setup Guide](docs/CLERK-SETUP.md)
- [Technical Reference](docs/CLERK-IMPLEMENTATION.md)
- [Project Documentation](docs/)
- [Clerk Documentation](https://clerk.com/docs)

## Commands Reference

```bash
# Start database
docker compose up -d postgres

# Stop database
docker compose down

# Run migrations
npx prisma migrate dev

# Open database GUI
npx prisma studio

# Import brokers
npx tsx scripts/import-brokers.ts
npx tsx scripts/import-additional-brokers.ts

# Check broker stats
npx tsx scripts/broker-stats.ts

# Start dev server
npm run dev

# Start webhook forwarding
clerk listen --forward-url http://localhost:3000/api/webhooks/clerk
```

## Project Structure

```
privacy-remover/
├── app/                    # Next.js app
│   ├── api/webhooks/      # Clerk webhook handler
│   ├── dashboard/         # Protected dashboard
│   ├── sign-in/           # Sign-in page
│   └── sign-up/           # Sign-up page
├── lib/                   # Services and utilities
│   ├── services/          # Business logic
│   └── templates/         # Email templates
├── prisma/                # Database schema
├── scripts/               # Import and utility scripts
├── docs/                  # Documentation
└── proxy.ts              # Clerk middleware
```

Happy coding! 🚀
