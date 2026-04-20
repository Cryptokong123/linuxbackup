# 🚀 Quick Start Guide

## Option 1: Using Docker (Recommended - No Node.js Required!)

### Prerequisites
- Docker and Docker Compose installed
- Clerk account (free at clerk.com)

### Steps

1. **Set up environment variables**

```bash
# Generate encryption key
docker run --rm node:20-alpine node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"

# Edit apps/api/.env
nano apps/api/.env
# Add:
# - DATABASE_URL (already set in docker-compose.yml)
# - CLERK_SECRET_KEY (from clerk.com dashboard)
# - ENCRYPTION_KEY (from command above)

# Edit apps/web/.env.local
nano apps/web/.env.local
# Add:
# - NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY (from clerk.com dashboard)
# - CLERK_SECRET_KEY (same as above)
```

2. **Start everything**

```bash
docker-compose up
```

That's it! The application will be available at:
- **Web App**: http://localhost:3000
- **API**: http://localhost:3001
- **Database**: localhost:5432

### Stopping the Application

```bash
# Stop containers
docker-compose down

# Stop and remove all data
docker-compose down -v
```

## Option 2: Local Development (Requires Node.js 20+)

### Prerequisites
- Node.js 20+ installed
- PostgreSQL 15+ installed and running
- Clerk account

### Steps

1. **Install dependencies**

```bash
npm install
cd apps/api && npm install && cd ../..
cd apps/web && npm install && cd ../..
```

2. **Set up database**

```bash
# Create database
createdb inboxnuke

# Update apps/api/.env with your database URL
DATABASE_URL="postgresql://localhost:5432/inboxnuke"
```

3. **Generate encryption key**

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
# Copy output to ENCRYPTION_KEY in apps/api/.env
```

4. **Set up Prisma**

```bash
cd apps/api
npm run db:generate
npm run db:push
cd ../..
```

5. **Start development servers**

```bash
npm run dev
```

## 🔑 Getting Clerk Credentials

1. Go to [clerk.com](https://clerk.com) and sign up
2. Create a new application
3. Go to "API Keys" in the dashboard
4. Copy:
   - **Publishable Key** → `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` in `apps/web/.env.local`
   - **Secret Key** → `CLERK_SECRET_KEY` in both `.env` files
5. In "Email, Phone, Username" settings, enable "Email address"

## 🎯 First Steps After Setup

1. Open http://localhost:3000
2. Click "Get Started Free"
3. Create an account with your email
4. You'll be redirected to the dashboard
5. The dashboard will show your subscription status (FREE tier by default)

## 🐛 Troubleshooting

### Docker Issues

**Port already in use:**
```bash
# Check what's using the port
lsof -i :3000
lsof -i :3001
lsof -i :5432

# Kill the process or change ports in docker-compose.yml
```

**Database connection failed:**
```bash
# Check if postgres container is healthy
docker-compose ps

# View logs
docker-compose logs postgres
docker-compose logs api
```

### Clerk Authentication Issues

- Make sure you've added the correct keys to `.env` and `.env.local`
- Check that email authentication is enabled in Clerk dashboard
- Verify the keys don't have extra spaces or quotes

### Can't Access the Application

- Make sure all containers are running: `docker-compose ps`
- Check logs: `docker-compose logs -f`
- Try restarting: `docker-compose restart`

## 📝 What's Working

Currently implemented:
- ✅ User authentication with Clerk
- ✅ Dashboard showing user info
- ✅ Subscription status display
- ✅ Email accounts list (empty for now)
- ✅ Database with Prisma ORM
- ✅ API endpoints for user and subscription data

## 🚧 What's Next

To complete the application, you'll need to implement:
- Email provider integrations (Gmail, Outlook, IMAP)
- Email scanning functionality
- Unsubscribe logic (mailto and HTTPS)
- Stripe payment integration
- Mobile apps (React Native)

See the [Implementation Tasks](~/.kiro/specs/inbox-nuke/tasks.md) for the full roadmap.
