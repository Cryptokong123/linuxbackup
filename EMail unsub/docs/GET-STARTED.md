# 🎯 Get Started in 5 Minutes

## Quick Setup (3 commands!)

```bash
# 1. Install Docker
./scripts/install-docker.sh

# 2. Log out and back in (or run: newgrp docker)

# 3. Check if everything is ready
./scripts/check-setup.sh
```

If the check passes, you're ready! If not, follow the instructions it gives you.

## Full Setup Guide

See **[START.md](START.md)** for the complete step-by-step guide.

## What You Need

1. **Docker** - We'll install this for you
2. **Clerk Account** - Free at https://clerk.com (takes 2 minutes to set up)
3. **5 minutes** - That's it!

## The Process

1. ✅ Install Docker → `./scripts/install-docker.sh`
2. ✅ Sign up at clerk.com and get API keys
3. ✅ Edit `apps/api/.env` with your Clerk secret key
4. ✅ Edit `apps/web/.env.local` with your Clerk publishable key
5. ✅ Generate encryption key and add to `.env`
6. ✅ Run `docker compose up`
7. ✅ Open http://localhost:3000

## After Setup

Once running, you'll have:
- **Web app** at http://localhost:3000
- **API** at http://localhost:3001
- **PostgreSQL database** running in Docker
- **Full authentication** with Clerk
- **User dashboard** showing subscription status

## What's Built

The foundation is complete:
- ✅ Backend API (Express + TypeScript + Prisma)
- ✅ Web Frontend (Next.js 14 + React + Tailwind)
- ✅ Database (PostgreSQL with proper schema)
- ✅ Authentication (Clerk integration)
- ✅ User management
- ✅ Subscription tracking

## What's Next

To complete the full application, you'll implement:
1. Email provider integrations (Gmail, Outlook, IMAP)
2. Email scanning functionality
3. Unsubscribe logic
4. Payment processing (optional)

See the [Implementation Tasks](~/.kiro/specs/inbox-nuke/tasks.md) for details.

## Need Help?

- **Setup issues?** → See [START.md](START.md)
- **Docker problems?** → Run `./scripts/check-setup.sh`
- **Can't access app?** → Check `docker compose logs`
- **Want to understand the code?** → See [README.md](README.md)

## Quick Commands

```bash
# Start everything
docker compose up

# Stop everything
docker compose down

# View logs
docker compose logs -f

# Fresh restart
docker compose down -v && docker compose up

# Check status
docker compose ps
```

---

**Ready?** Open [START.md](START.md) and let's get this running! 🚀
