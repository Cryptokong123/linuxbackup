# Getting Started with Your Docs

## What We Built

A clean, modern Next.js application with:

### ✅ Landing Page (/)
- Beautiful gradient hero section
- Feature showcase
- Call-to-action buttons

### ✅ App Routes (/app)
- `/app` - App home with sign in/sign up options
- `/app/login` - Login page with email/password and Google OAuth UI
- `/app/signup` - Signup page with email/password and Google OAuth UI

### ✅ Branding
- Name: "Your Docs"
- Colors: Purple gradient (primary-500 to purple-600)
- Clean, modern design with Tailwind CSS

## Current Status

The app is now running at **http://localhost:3000**

You can:
1. Visit the landing page at `/`
2. Click "Get Started" or "Sign In" to go to `/app`
3. Navigate to login (`/app/login`) or signup (`/app/signup`)

## Next Steps

To continue building, we need to add:

1. **Authentication**
   - Set up NextAuth.js with Google OAuth
   - Add email/password authentication
   - Session management

2. **Database**
   - Set up Prisma with PostgreSQL
   - Create user, team, document models
   - Run migrations

3. **Editor**
   - Integrate TipTap or ProseMirror
   - Look at Outline's editor implementation for reference
   - Add real-time collaboration

4. **Subscription System**
   - Integrate Stripe
   - Implement FREE, PLUS, PRO, ENTERPRISE tiers
   - Usage tracking and limits

## Reference: Outline Fork

The `outline-fork` directory contains Outline's codebase. Use it to:
- See how they implement the editor (`outline-fork/app/editor`)
- Learn about real-time collaboration (`outline-fork/server/collaboration`)
- Understand document structure (`outline-fork/server/models`)
- Study their API design (`outline-fork/server/routes/api`)

## Development Commands

```bash
# Start dev server
npm run dev

# Build for production
npm run build

# Start production server
npm start

# Run linter
npm run lint
```

## Project Structure

```
/src
  /app
    /app          # App routes (/app/*)
      /login      # Login page
      /signup     # Signup page
    page.tsx      # Landing page (/)
    layout.tsx    # Root layout
    globals.css   # Global styles
/outline-fork     # Reference (Outline codebase)
```
