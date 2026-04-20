# 🚀 Getting InboxNuke Running on Your Machine

## Step 1: Install Docker

Run this command to install Docker:

```bash
./scripts/install-docker.sh
```

After installation completes, you MUST either:
- **Option A**: Log out and log back in to your system
- **Option B**: Run `newgrp docker` in your terminal

Then verify Docker is working:
```bash
docker --version
docker compose version
```

You should see version numbers for both commands.

## Step 2: Get Clerk API Keys (Free)

1. Go to https://clerk.com and sign up (it's free)
2. Click "Create Application"
3. Give it a name like "InboxNuke Dev"
4. Click "Create Application"
5. You'll see your API keys - keep this page open!

## Step 3: Configure Environment Variables

### Backend API Configuration

Edit `apps/api/.env`:

```bash
nano apps/api/.env
```

Update these values:
```env
# Database (already configured for Docker)
DATABASE_URL="postgresql://inboxnuke:inboxnuke_dev_password@postgres:5432/inboxnuke?schema=public"

# Clerk (copy from clerk.com dashboard)
CLERK_SECRET_KEY="sk_test_YOUR_SECRET_KEY_HERE"

# Encryption key (generate below)
ENCRYPTION_KEY="PASTE_GENERATED_KEY_HERE"

# Leave the rest as-is for now
```

To generate the encryption key, run:
```bash
docker run --rm node:20-alpine node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Copy the output and paste it as `ENCRYPTION_KEY` in the `.env` file.

### Frontend Configuration

Edit `apps/web/.env.local`:

```bash
nano apps/web/.env.local
```

Update these values:
```env
# Clerk (copy from clerk.com dashboard)
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY="pk_test_YOUR_PUBLISHABLE_KEY_HERE"
CLERK_SECRET_KEY="sk_test_YOUR_SECRET_KEY_HERE"

# API URL (already configured)
NEXT_PUBLIC_API_URL="http://localhost:3001"

# Leave the rest as-is
```

## Step 4: Start the Application

From the project root directory, run:

```bash
docker compose up
```

This will:
1. Start PostgreSQL database
2. Start the backend API (with automatic database setup)
3. Start the web frontend

**First time startup takes 2-3 minutes** as Docker downloads images and installs dependencies.

You'll see lots of output. Wait until you see:
```
inboxnuke-web  | ▲ Next.js 14.0.4
inboxnuke-web  | - Local:        http://localhost:3000
inboxnuke-api  | 🚀 InboxNuke API server running on http://localhost:3001
```

## Step 5: Access the Application

Open your browser and go to:

**http://localhost:3000**

You should see the InboxNuke landing page!

## Step 6: Create Your First Account

1. Click "Get Started Free"
2. Enter your email and create a password
3. You'll be redirected to the dashboard
4. You should see:
   - Your email address in the top right
   - Subscription status showing "FREE" tier
   - Empty email accounts list

## 🎉 Success!

Your InboxNuke application is now running locally!

## Common Commands

### Start the application
```bash
docker compose up
```

### Start in background (detached mode)
```bash
docker compose up -d
```

### Stop the application
```bash
docker compose down
```

### View logs
```bash
docker compose logs -f
```

### Restart everything
```bash
docker compose restart
```

### Stop and remove all data (fresh start)
```bash
docker compose down -v
```

### Rebuild after code changes
```bash
docker compose up --build
```

## Accessing the Services

- **Web App**: http://localhost:3000
- **API**: http://localhost:3001
- **API Health Check**: http://localhost:3001/health
- **Database**: localhost:5432
  - Username: `inboxnuke`
  - Password: `inboxnuke_dev_password`
  - Database: `inboxnuke`

## Troubleshooting

### "Port already in use" error

Check what's using the ports:
```bash
sudo lsof -i :3000
sudo lsof -i :3001
sudo lsof -i :5432
```

Kill the process or change the port in `docker-compose.yml`.

### "Cannot connect to Docker daemon"

Make sure Docker is running:
```bash
sudo systemctl start docker
```

Or if you just installed Docker, log out and back in.

### Clerk authentication not working

1. Double-check your keys in `.env` and `.env.local`
2. Make sure there are no extra spaces or quotes
3. Verify in Clerk dashboard that "Email address" is enabled under "Email, Phone, Username"

### Database connection errors

```bash
# Check if postgres container is healthy
docker compose ps

# View postgres logs
docker compose logs postgres

# Restart just the database
docker compose restart postgres
```

### Application won't start

```bash
# View all logs
docker compose logs

# Rebuild everything from scratch
docker compose down -v
docker compose up --build
```

## What's Working Now

✅ User authentication with Clerk  
✅ User dashboard  
✅ Subscription status display  
✅ PostgreSQL database  
✅ RESTful API with Express  
✅ Next.js web frontend  

## What's Next

The basic infrastructure is running! To complete the application, you'll need to implement:

1. **Email Provider Integrations** (Gmail, Outlook, IMAP)
2. **Email Scanning** (extract List-Unsubscribe headers)
3. **Unsubscribe Logic** (mailto and HTTPS methods)
4. **Stripe Payments** (optional)
5. **Mobile Apps** (React Native - optional)

See `~/.kiro/specs/inbox-nuke/tasks.md` for the complete implementation roadmap.

## Need Help?

- Check the logs: `docker compose logs -f`
- Restart everything: `docker compose restart`
- Fresh start: `docker compose down -v && docker compose up`
- View the full README: `cat README.md`
