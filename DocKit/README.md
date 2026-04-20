# Your Docs

A modern team knowledge base platform built with Next.js, inspired by Outline.

## Project Structure

- `/src` - Main application code (Next.js 14 with App Router)
- `/outline-fork` - Reference implementation (Outline fork for learning)
- `/requirements.md` - Product requirements
- `/design.md` - Technical design document
- `/tasks.md` - Implementation tasks

## Getting Started

### Prerequisites

- Node.js 18+ 
- npm or yarn

### Installation

```bash
# Install dependencies
npm install

# Run development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to see the landing page.

## Features

### Current
- ✅ Landing page at `/`
- ✅ App routes at `/app`
- ✅ Login/Signup pages
- ✅ Tailwind CSS styling

### Planned (from requirements.md)
- 🔄 Authentication (Google OAuth, Email/Password)
- 🔄 Subscription tiers (FREE, PLUS, PRO, ENTERPRISE)
- 🔄 Rich text editor with real-time collaboration
- 🔄 Document management
- 🔄 Team workspaces
- 🔄 GitHub sync
- 🔄 Custom domains
- 🔄 Analytics
- 🔄 API access

## Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **Database**: TBD (Prisma + PostgreSQL recommended)
- **Auth**: TBD (NextAuth.js recommended)
- **Editor**: TBD (TipTap or ProseMirror)
- **Payments**: TBD (Stripe recommended)

## Development Approach

We're building from scratch but using Outline as a reference for:
- Editor implementation
- Real-time collaboration
- Document structure
- Search functionality

The `outline-fork` directory contains the Outline codebase for reference only.

## License

Proprietary
