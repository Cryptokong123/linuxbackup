# 📁 Project Structure

## Root Directory (Clean & Organized)

```
inbox-nuke/
├── apps/                    # Application code
│   ├── api/                 # Backend API
│   └── web/                 # Web frontend
│
├── docs/                    # All documentation
│   ├── GET-STARTED.md       # Quick start (5 min)
│   ├── START.md             # Detailed setup guide
│   ├── PROJECT-STATUS.md    # Current progress
│   └── STRUCTURE.md         # This file
│
├── scripts/                 # Setup & utility scripts
│   ├── INSTALL-AND-RUN.sh   # Main setup script ⭐
│   ├── check-setup.sh       # Validate configuration
│   └── install-docker.sh    # Docker installation
│
├── .gitignore               # Git ignore rules
├── docker-compose.yml       # Docker orchestration
├── package.json             # Root workspace config
└── README.md                # Main documentation ⭐
```

## Application Structure

### Backend API (`apps/api/`)

```
apps/api/
├── src/
│   ├── config/
│   │   └── database.ts          # Prisma client
│   ├── middleware/
│   │   ├── auth.middleware.ts   # Clerk authentication
│   │   ├── error.middleware.ts  # Error handling
│   │   └── rate-limit.middleware.ts
│   ├── services/
│   │   └── encryption.service.ts # AES-256-GCM encryption
│   ├── app.ts                   # Express app setup
│   └── index.ts                 # Server entry point
│
├── prisma/
│   └── schema.prisma            # Database schema
│
├── .env                         # Environment variables
├── .env.example                 # Template
├── Dockerfile                   # Docker config
├── package.json                 # Dependencies
└── tsconfig.json                # TypeScript config
```

### Web Frontend (`apps/web/`)

```
apps/web/
├── src/
│   ├── app/
│   │   ├── dashboard/
│   │   │   └── page.tsx         # Dashboard page
│   │   ├── globals.css          # Global styles
│   │   ├── layout.tsx           # Root layout
│   │   └── page.tsx             # Landing page
│   ├── lib/
│   │   └── api-client.ts        # API client with auth
│   └── middleware.ts            # Clerk middleware
│
├── .env.local                   # Environment variables
├── .env.local.example           # Template
├── Dockerfile                   # Docker config
├── next.config.js               # Next.js config
├── package.json                 # Dependencies
├── postcss.config.js            # PostCSS config
├── tailwind.config.ts           # Tailwind config
└── tsconfig.json                # TypeScript config
```

## Documentation Files

### Start Here
- **README.md** - Main documentation, quick overview
- **docs/GET-STARTED.md** - 5-minute quick start guide

### Detailed Guides
- **docs/START.md** - Step-by-step setup instructions
- **docs/PROJECT-STATUS.md** - What's built, what's next
- **docs/STRUCTURE.md** - This file

### Spec Documents (in `~/.kiro/specs/inbox-nuke/`)
- **requirements.md** - 10 requirements, 60+ acceptance criteria
- **design.md** - Architecture, 37 correctness properties
- **tasks.md** - 16 tasks, 70+ subtasks

## Scripts

### Main Script (Use This!)
- **scripts/INSTALL-AND-RUN.sh** - One-command setup and launch

### Utility Scripts
- **scripts/check-setup.sh** - Validate configuration
- **scripts/install-docker.sh** - Install Docker (one-time)

## File Organization Philosophy

### Root Directory
- Keep it minimal and clean
- Only essential files: README, docker-compose, package.json, .gitignore

### Documentation
- All `.md` files go in `docs/`
- Exception: README.md stays in root (convention)

### Scripts
- All `.sh` files go in `scripts/`
- Make them executable: `chmod +x scripts/*.sh`
- Delete one-time scripts after use (like install-docker.sh)

### Application Code
- All source code in `apps/`
- Each app is self-contained with its own dependencies

## Cleanup Checklist

After initial setup, you can delete:
- ✅ `scripts/install-docker.sh` (after Docker is installed)
- ✅ `scripts/setup.sh` (if not using it)

Keep:
- ✅ `scripts/INSTALL-AND-RUN.sh` (main entry point)
- ✅ `scripts/check-setup.sh` (useful for troubleshooting)
- ✅ All documentation in `docs/`

## Quick Reference

```bash
# Start the app
docker compose up

# Check setup
./scripts/check-setup.sh

# Read docs
cat docs/GET-STARTED.md
cat docs/START.md
cat docs/PROJECT-STATUS.md

# View structure
tree -L 2 -I 'node_modules|.next|dist'
```
