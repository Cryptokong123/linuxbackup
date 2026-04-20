# Clerk Authentication Setup Guide

## Overview

This application uses Clerk for authentication following the official Next.js App Router integration pattern.

## Quick Start

### 1. Install Clerk SDK

The Clerk SDK is already installed. If you need to reinstall:

```bash
npm install @clerk/nextjs@latest
```

### 2. Get Your API Keys

1. Go to [Clerk Dashboard - API Keys](https://dashboard.clerk.com/last-active?path=api-keys)
2. Copy your **Publishable Key** (starts with `pk_test_`)
3. Copy your **Secret Key** (starts with `sk_test_`)

### 3. Set Environment Variables

Create a `.env.local` file in the project root:

```bash
# .env.local
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_your_key_here
CLERK_SECRET_KEY=sk_test_your_key_here
```

**Important:** Use `.env.local` (not `.env`) for Clerk keys. This file is gitignored by default.

### 4. Configure Webhooks

Webhooks sync user data from Clerk to our database.

#### Local Development:

1. Install Clerk CLI:
   ```bash
   npm install -g @clerk/clerk-cli
   ```

2. Start webhook forwarding:
   ```bash
   clerk listen --forward-url http://localhost:3000/api/webhooks/clerk
   ```

3. Copy the webhook signing secret and add to `.env.local`:
   ```bash
   CLERK_WEBHOOK_SECRET=whsec_your_secret_here
   ```

#### Production:

1. In Clerk dashboard, go to **Webhooks**
2. Click **Add Endpoint**
3. Enter: `https://yourdomain.com/api/webhooks/clerk`
4. Subscribe to events:
   - `user.created`
   - `user.updated`
   - `user.deleted`
5. Copy signing secret to production environment

### 5. Start Development Server

```bash
npm run dev
```

Visit `http://localhost:3000` and test sign-in/sign-up.

## Implementation Details

### Files Created

- `proxy.ts` - Clerk middleware using `clerkMiddleware()` from `@clerk/nextjs/server`
- `app/layout.tsx` - Wrapped with `<ClerkProvider>` and includes auth UI components
- `app/sign-in/[[...sign-in]]/page.tsx` - Sign-in page
- `app/sign-up/[[...sign-up]]/page.tsx` - Sign-up page
- `app/dashboard/page.tsx` - Protected dashboard (requires authentication)
- `app/api/webhooks/clerk/route.ts` - Webhook handler for user sync

### Authentication Flow

1. User clicks "Sign In" or "Sign Up" in header
2. Clerk modal appears (no redirect needed)
3. After authentication, user is redirected to `/dashboard`
4. Webhook fires to sync user data to database
5. User record created in PostgreSQL with Clerk ID

### Protected Routes

The dashboard automatically checks authentication:

```typescript
import { auth } from '@clerk/nextjs/server';

const { userId } = await auth();
if (!userId) {
  redirect('/sign-in');
}
```

## Configure Sign-In Options

In Clerk Dashboard → **User & Authentication**:

1. **Email, Phone, Username** - Enable email (required)
2. **Social Connections** - Optionally enable:
   - Google OAuth
   - GitHub OAuth
   - Other providers

## Testing

1. Start database: `docker compose up -d postgres`
2. Start dev server: `npm run dev`
3. Start webhook forwarding: `clerk listen --forward-url http://localhost:3000/api/webhooks/clerk`
4. Visit `http://localhost:3000`
5. Click "Sign Up" and create account
6. Verify redirect to dashboard
7. Check database: `npx prisma studio`

## Troubleshooting

### Users not syncing to database

- Verify webhook forwarding is running
- Check `CLERK_WEBHOOK_SECRET` is set in `.env.local`
- View webhook logs in Clerk dashboard
- Ensure PostgreSQL is running

### Authentication not working

- Verify keys are in `.env.local` (not `.env`)
- Restart dev server after changing environment variables
- Clear browser cookies
- Check Clerk dashboard for errors

### Import errors

- All Clerk imports should be from `@clerk/nextjs` or `@clerk/nextjs/server`
- Never use deprecated `authMiddleware()` - use `clerkMiddleware()` instead
- Ensure `proxy.ts` is in project root (or `src/` if using src directory)

## What NOT to Do

❌ Don't use `authMiddleware()` (deprecated)
❌ Don't create `middleware.ts` (use `proxy.ts` instead)
❌ Don't use pages-based approach (`_app.tsx`)
❌ Don't store keys in `.env` (use `.env.local`)
❌ Don't import from wrong packages

## Resources

- [Clerk Next.js Quickstart](https://clerk.com/docs/nextjs/getting-started/quickstart)
- [Clerk App Router Guide](https://clerk.com/docs/references/nextjs/overview)
- [Clerk Webhooks](https://clerk.com/docs/integrations/webhooks)
- [Clerk Dashboard](https://dashboard.clerk.com)
