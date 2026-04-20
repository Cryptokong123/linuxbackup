# Clerk Implementation - Technical Reference

## Implementation Summary

This document provides a technical overview of the Clerk authentication implementation following the official Next.js App Router pattern.

## Files Implemented

### 1. `proxy.ts` (Root Level)
Clerk middleware using the official `clerkMiddleware()` function.

```typescript
import { clerkMiddleware } from "@clerk/nextjs/server";

export default clerkMiddleware();

export const config = {
  matcher: [
    "/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)",
    "/(api|trpc)(.*)",
  ],
};
```

**Key Points:**
- Uses `clerkMiddleware()` from `@clerk/nextjs/server` (NOT deprecated `authMiddleware()`)
- Matcher pattern excludes Next.js internals and static files
- Always runs for API routes

### 2. `app/layout.tsx`
Root layout wrapped with ClerkProvider and auth UI components.

**Components Used:**
- `<ClerkProvider>` - Wraps entire app
- `<SignInButton>` - Modal sign-in trigger
- `<SignUpButton>` - Modal sign-up trigger
- `<UserButton>` - User profile menu
- `<SignedIn>` - Shows content only when authenticated
- `<SignedOut>` - Shows content only when not authenticated

**Header Implementation:**
- Sign In/Sign Up buttons for unauthenticated users
- User profile button for authenticated users
- Modal-based (no page redirects)

### 3. `app/sign-in/[[...sign-in]]/page.tsx`
Dedicated sign-in page using Clerk's `<SignIn>` component.

```typescript
import { SignIn } from '@clerk/nextjs';

export default function SignInPage() {
  return (
    <div className="flex min-h-screen items-center justify-center">
      <SignIn />
    </div>
  );
}
```

### 4. `app/sign-up/[[...sign-up]]/page.tsx`
Dedicated sign-up page using Clerk's `<SignUp>` component.

```typescript
import { SignUp } from '@clerk/nextjs';

export default function SignUpPage() {
  return (
    <div className="flex min-h-screen items-center justify-center">
      <SignUp />
    </div>
  );
}
```

### 5. `app/dashboard/page.tsx`
Protected route example with authentication check.

```typescript
import { auth } from '@clerk/nextjs/server';
import { redirect } from 'next/navigation';

export default async function DashboardPage() {
  const { userId } = await auth();
  
  if (!userId) {
    redirect('/sign-in');
  }
  
  // Protected content here
}
```

**Key Points:**
- Uses `auth()` from `@clerk/nextjs/server`
- Server component (async)
- Redirects to sign-in if not authenticated
- Shows broker statistics from database

### 6. `app/api/webhooks/clerk/route.ts`
Webhook handler for syncing Clerk users to PostgreSQL.

**Events Handled:**
- `user.created` - Creates user in database
- `user.updated` - Updates user email
- `user.deleted` - Deletes user (cascade)

**Security:**
- Verifies webhook signature using Svix
- Requires `CLERK_WEBHOOK_SECRET` environment variable
- Returns 400 for invalid signatures

**Database Operations:**
- Creates user with `clerkUserId`, `email`, `subscriptionTier: 'FREE'`
- Updates email on user.updated
- Deletes user and related data on user.deleted

## Environment Variables

### Required in `.env.local`:
```bash
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_...
CLERK_SECRET_KEY=sk_test_...
CLERK_WEBHOOK_SECRET=whsec_...
```

**Important:**
- Use `.env.local` (NOT `.env`) for Clerk keys
- `.env.local` is gitignored by default
- Get keys from [Clerk Dashboard](https://dashboard.clerk.com/last-active?path=api-keys)

## Authentication Flow

### Sign-Up Flow:
1. User clicks "Sign Up" button in header
2. Clerk modal appears (no page redirect)
3. User enters email and password
4. Clerk creates user account
5. Webhook fires to `POST /api/webhooks/clerk`
6. User record created in PostgreSQL
7. User redirected to `/dashboard`

### Sign-In Flow:
1. User clicks "Sign In" button in header
2. Clerk modal appears
3. User enters credentials
4. Clerk authenticates user
5. User redirected to `/dashboard`

### Protected Route Access:
1. User visits `/dashboard`
2. `auth()` checks for valid session
3. If authenticated: show dashboard
4. If not authenticated: redirect to `/sign-in`

## Webhook Setup

### Local Development:
```bash
# Install Clerk CLI
npm install -g @clerk/clerk-cli

# Start webhook forwarding
clerk listen --forward-url http://localhost:3000/api/webhooks/clerk

# Copy the webhook secret to .env.local
CLERK_WEBHOOK_SECRET=whsec_...
```

### Production:
1. Go to Clerk Dashboard → Webhooks
2. Add endpoint: `https://yourdomain.com/api/webhooks/clerk`
3. Subscribe to: `user.created`, `user.updated`, `user.deleted`
4. Copy signing secret to production environment

## Database Schema

Users are stored in the `User` table:

```prisma
model User {
  id                 String   @id @default(cuid())
  clerkUserId        String   @unique
  email              String   @unique
  subscriptionTier   SubscriptionTier @default(FREE)
  subscriptionStatus String   @default("active")
  createdAt          DateTime @default(now())
  updatedAt          DateTime @updatedAt
  
  // Relations
  privacyProfiles    PrivacyProfile[]
  removalRecords     BrokerRemovalRecord[]
  actions            UserAction[]
  notifications      UserNotification[]
  notificationPrefs  NotificationPreferences?
}
```

## Testing Checklist

- [ ] Start PostgreSQL: `docker compose up -d postgres`
- [ ] Add Clerk keys to `.env.local`
- [ ] Start webhook forwarding: `clerk listen --forward-url http://localhost:3000/api/webhooks/clerk`
- [ ] Start dev server: `npm run dev`
- [ ] Visit `http://localhost:3000`
- [ ] Click "Sign Up" and create account
- [ ] Verify redirect to `/dashboard`
- [ ] Check database: `npx prisma studio`
- [ ] Verify user record exists with correct `clerkUserId`
- [ ] Test sign out and sign in
- [ ] Test protected route access

## Common Issues

### Users not syncing to database
- Check webhook forwarding is running
- Verify `CLERK_WEBHOOK_SECRET` in `.env.local`
- Check webhook logs in Clerk dashboard
- Ensure PostgreSQL is running

### Authentication not working
- Verify keys are in `.env.local` (not `.env`)
- Restart dev server after changing `.env.local`
- Clear browser cookies
- Check Clerk dashboard for errors

### Import errors
- All imports should be from `@clerk/nextjs` or `@clerk/nextjs/server`
- Never use deprecated `authMiddleware()`
- Ensure `proxy.ts` is in project root

## What NOT to Do

❌ Don't use `authMiddleware()` (deprecated)
❌ Don't create `middleware.ts` (use `proxy.ts`)
❌ Don't use pages-based approach (`_app.tsx`)
❌ Don't store keys in `.env` (use `.env.local`)
❌ Don't import from wrong packages
❌ Don't use `createRouteMatcher` (outdated pattern)

## Official Resources

- [Clerk Next.js Quickstart](https://clerk.com/docs/nextjs/getting-started/quickstart)
- [Clerk App Router Guide](https://clerk.com/docs/references/nextjs/overview)
- [Clerk Webhooks](https://clerk.com/docs/integrations/webhooks)
- [Clerk Dashboard](https://dashboard.clerk.com)

## Next Steps

After authentication is working:
1. Add tier-based access control
2. Create account settings page
3. Implement account deletion UI
4. Add user profile management
5. Build privacy profile creation flow
