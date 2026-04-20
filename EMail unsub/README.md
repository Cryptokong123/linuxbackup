# InboxNuke 💣

Privacy-first email cleanup tool that scans Gmail, Outlook, Yahoo, iCloud, and any IMAP email provider for newsletters and marketing subscriptions, then lets users mass-unsubscribe from hundreds of senders in seconds.

## 🚀 Quick Start (Docker - Recommended)

```bash
# 1. Run the setup script
./scripts/INSTALL-AND-RUN.sh

# 2. Follow the prompts to configure Clerk and encryption key

# 3. Access the app at http://localhost:3000
```

That's it! The script handles Docker installation, configuration checks, and startup.

## 📚 Documentation

- **[Complete Summary](docs/SUMMARY.md)** - Everything in one place
- **[Get Started Guide](docs/GET-STARTED.md)** - Quick 5-minute setup
- **[Detailed Setup](docs/START.md)** - Step-by-step instructions
- **[Project Status](docs/PROJECT-STATUS.md)** - What's built and what's next
- **[Project Structure](docs/STRUCTURE.md)** - File organization

## 🎯 What's Working Now

- ✅ User authentication with Clerk
- ✅ Dashboard with subscription status
- ✅ PostgreSQL database with Prisma
- ✅ RESTful API with Express + TypeScript
- ✅ Next.js 14 web frontend
- ✅ Docker containerization

## 🏗️ Tech Stack

**Frontend**: Next.js 14, React, TypeScript, Tailwind CSS  
**Backend**: Node.js 20+, Express, TypeScript, Prisma  
**Database**: PostgreSQL 15+  
**Auth**: Clerk  
**Infrastructure**: Docker, Docker Compose

## 📋 Quick Commands

```bash
# Start the application
docker compose up

# Start in background
docker compose up -d

# Stop the application
docker compose down

# View logs
docker compose logs -f

# Check setup status
./scripts/check-setup.sh

# Fresh restart (removes all data)
docker compose down -v && docker compose up
```

## 🏗️ Project Structure

```
inbox-nuke/
├── apps/
│   ├── api/              # Express.js backend API
│   └── web/              # Next.js web frontend
├── docs/                 # Documentation
│   ├── GET-STARTED.md    # Quick start guide
│   ├── START.md          # Detailed setup
│   └── PROJECT-STATUS.md # Current status
├── scripts/              # Setup and utility scripts
│   ├── INSTALL-AND-RUN.sh # Main setup script
│   ├── check-setup.sh    # Validate configuration
│   └── install-docker.sh # Docker installation
├── docker-compose.yml    # Multi-container setup
└── README.md             # This file
```

## 🔧 Development

The easiest way to develop is using Docker:

```bash
# Start with live reload
docker compose up

# Code changes in apps/api and apps/web will auto-reload
```

For local development without Docker, see [docs/START.md](docs/START.md).

## 🌐 API Endpoints

See [docs/START.md](docs/START.md) for complete API documentation.

## 📝 Next Steps

See [docs/PROJECT-STATUS.md](docs/PROJECT-STATUS.md) for what's built and what's next.

The foundation is complete! Next up:
1. Email provider integrations (Gmail, Outlook, IMAP)
2. Email scanning functionality
3. Unsubscribe logic
4. Payment processing (optional)

## 🐛 Troubleshooting

See [docs/START.md](docs/START.md) for detailed troubleshooting.

Quick fixes:
```bash
# Check setup
./scripts/check-setup.sh

# View logs
docker compose logs -f

# Fresh restart
docker compose down -v && docker compose up
```

## 📚 Full Documentation

- **Specs**: `~/.kiro/specs/inbox-nuke/`
  - [requirements.md](~/.kiro/specs/inbox-nuke/requirements.md)
  - [design.md](~/.kiro/specs/inbox-nuke/design.md)
  - [tasks.md](~/.kiro/specs/inbox-nuke/tasks.md)
- **Guides**: `docs/`
  - [GET-STARTED.md](docs/GET-STARTED.md)
  - [START.md](docs/START.md)
  - [PROJECT-STATUS.md](docs/PROJECT-STATUS.md)
