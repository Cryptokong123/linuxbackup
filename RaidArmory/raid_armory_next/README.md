# RaidArmory

RAID: Shadow Legends community armory — build your roster, track progress, share your page.

## Stack

- **Next.js 14** (App Router)
- **PostgreSQL** + **Prisma**
- **NextAuth.js** (credentials)
- **Tailwind CSS**
- **OpenAI** gpt-4o-mini

## Getting Started

```bash
# 1. Install dependencies
npm install

# 2. Copy env and fill in values
cp .env.example .env

# 3. Push schema to DB
npm run db:push

# 4. Seed champion database
npm run db:seed

# 5. Start dev server
npm run dev
```

## Environment Variables

| Variable | Description |
|---|---|
| `DATABASE_URL` | PostgreSQL connection string |
| `NEXTAUTH_SECRET` | Random secret for JWT signing |
| `NEXTAUTH_URL` | App URL (e.g. http://localhost:3000) |
| `OPENAI_API_KEY` | OpenAI API key for AI advice |
| `R2_*` | Cloudflare R2 credentials for image storage |

## Key Routes

| Route | Description |
|---|---|
| `/` | Landing page |
| `/register` | Create account |
| `/login` | Sign in |
| `/dashboard` | Manage your roster + account |
| `/champions` | Browse all champions |
| `/u/:username` | Public armory page |

## Champion Sync

Run weekly to pull latest champion data:

```bash
npm run sync:champions
```

## Deployment

Recommended: [Railway](https://railway.app) or [Fly.io](https://fly.io)

Add a PostgreSQL plugin, set env vars, and deploy.
