# WEEE Tracker — IT Asset Disposal Management System

A full-stack web application for UK WEEE recycling and IT asset disposal businesses.

## Tech Stack

- Next.js 14 (App Router) + TypeScript
- Supabase (PostgreSQL + Auth + RLS)
- Tailwind CSS
- @react-pdf/renderer for PDF generation
- Vercel (deployment)

---

## Setup Guide

### 1. Create a Supabase Project

1. Go to [supabase.com](https://supabase.com) and create a free account
2. Create a new project
3. Note your **Project URL** and **anon key** from Settings → API

### 2. Run the Database Migration

1. In your Supabase project, go to **SQL Editor**
2. Copy the contents of `supabase/migrations/001_initial_schema.sql`
3. Paste and run it — this creates all tables, enums, RLS policies, and indexes

### 3. Create Your Admin User

1. In Supabase, go to **Authentication → Users**
2. Click **Add User** and create your admin account with email/password
3. Copy the user's UUID
4. In SQL Editor, run:
   ```sql
   UPDATE profiles SET role = 'admin' WHERE id = 'YOUR-UUID-HERE';
   ```

### 4. Run the Seed Script (optional)

In SQL Editor, run `supabase/seed.sql` to add default company settings.

### 5. Configure Environment Variables

Copy `.env.local.example` to `.env.local` and fill in your values:

```bash
cp .env.local.example .env.local
```

```env
NEXT_PUBLIC_SUPABASE_URL=https://yourproject.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key_here
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key_here
```

### 6. Run Locally

```bash
npm install
npm run dev
```

Visit `http://localhost:3000` — you'll be redirected to `/login`.

### 7. Deploy to Vercel

1. Push this repo to GitHub
2. Go to [vercel.com](https://vercel.com) and import the repo
3. Add the three environment variables in Vercel's project settings
4. Deploy — it's free on the Hobby tier

---

## Creating Client Logins

To give a client portal access:

1. In Supabase Auth, create a user with the client's email
2. In the SQL Editor, link them to their client record:
   ```sql
   UPDATE clients 
   SET auth_user_id = 'CLIENT-USER-UUID-HERE'
   WHERE email = 'client@theircompany.com';
   ```
3. The client can now log in at `/login` and see only their own data

---

## Document Types Generated

| Document | Legal Basis |
|----------|-------------|
| Waste Transfer Note | Environmental Protection (Duty of Care) Regulations 1991 |
| WEEE Disposal Certificate | WEEE Regulations 2013 |
| Asset Audit Report | Best practice ITAD documentation |
| Data Destruction Certificate | Coming soon — requires ADISA/ISO 27001 |

All records are retained indefinitely (never auto-deleted). WEEE records are legally required for 3 years minimum; best practice is 6 years.

---

## Reference Number Formats

- Waste Transfer Notes: `WTN-2025-00001`
- Asset IDs: `REC-2025-00001`
- Certificate References: `CERT-2025-00001`

---

## DEFRA Digital Waste Tracking (October 2026)

The system is built with export-ready data structures. When DEFRA's mandatory digital tracking goes live, a CSV export endpoint can be added at `/api/admin/export` to generate Environment Agency-compatible reports.

---

## Future Features (fields already in DB)

- Data Destruction Certificates (requires ADISA/ISO 27001 certification)
- Drive shredding reference numbers
- WEEE weight tracking (kg) for EA reporting
- Remarketing/resale value per device
- DEFRA digital waste tracking API integration
