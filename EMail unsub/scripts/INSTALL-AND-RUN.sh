#!/bin/bash

echo "╔════════════════════════════════════════════════════════════╗"
echo "║                                                            ║"
echo "║              InboxNuke Setup & Launch Script               ║"
echo "║                                                            ║"
echo "╚════════════════════════════════════════════════════════════╝"
echo ""

# Function to check if command exists
command_exists() {
    command -v "$1" >/dev/null 2>&1
}

# Step 1: Check Docker
echo "📋 Step 1: Checking Docker installation..."
if command_exists docker && command_exists docker-compose || docker compose version >/dev/null 2>&1; then
    echo "✅ Docker is already installed!"
    docker --version
else
    echo "❌ Docker not found. Installing..."
    ./scripts/install-docker.sh
    echo ""
    echo "⚠️  IMPORTANT: Docker has been installed!"
    echo "   You MUST log out and log back in for it to work."
    echo "   After logging back in, run this script again."
    exit 0
fi

# Check if Docker daemon is running
if ! docker ps >/dev/null 2>&1; then
    echo "❌ Docker daemon is not running"
    echo "   Starting Docker..."
    sudo systemctl start docker 2>/dev/null || sudo service docker start 2>/dev/null
    sleep 2
    if ! docker ps >/dev/null 2>&1; then
        echo "   Failed to start Docker. Please start it manually:"
        echo "   sudo systemctl start docker"
        exit 1
    fi
fi

echo ""

# Step 2: Check environment files
echo "📋 Step 2: Checking configuration files..."

if [ ! -f "apps/api/.env" ]; then
    echo "⚠️  Creating apps/api/.env from template..."
    cp apps/api/.env.example apps/api/.env
fi

if [ ! -f "apps/web/.env.local" ]; then
    echo "⚠️  Creating apps/web/.env.local from template..."
    cp apps/web/.env.local.example apps/web/.env.local
fi

# Check if Clerk keys are configured
CLERK_CONFIGURED=false
if grep -q "CLERK_SECRET_KEY=\"sk_test_" apps/api/.env 2>/dev/null && \
   grep -q "NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=\"pk_test_" apps/web/.env.local 2>/dev/null; then
    CLERK_CONFIGURED=true
fi

# Check if encryption key is configured
ENCRYPTION_CONFIGURED=false
if grep -q "ENCRYPTION_KEY=\"[a-f0-9]\{64\}\"" apps/api/.env 2>/dev/null; then
    ENCRYPTION_CONFIGURED=true
fi

if [ "$CLERK_CONFIGURED" = false ] || [ "$ENCRYPTION_CONFIGURED" = false ]; then
    echo ""
    echo "⚠️  Configuration needed!"
    echo ""
    
    if [ "$CLERK_CONFIGURED" = false ]; then
        echo "📝 You need to set up Clerk authentication:"
        echo "   1. Go to https://clerk.com and sign up (free)"
        echo "   2. Create a new application"
        echo "   3. Copy your API keys"
        echo "   4. Edit apps/api/.env and add CLERK_SECRET_KEY"
        echo "   5. Edit apps/web/.env.local and add NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY"
        echo ""
    fi
    
    if [ "$ENCRYPTION_CONFIGURED" = false ]; then
        echo "🔐 You need to generate an encryption key:"
        echo "   Run this command:"
        echo "   docker run --rm node:20-alpine node -e \"console.log(require('crypto').randomBytes(32).toString('hex'))\""
        echo ""
        echo "   Then add it to apps/api/.env as ENCRYPTION_KEY"
        echo ""
    fi
    
    echo "After configuration, run this script again!"
    echo ""
    echo "For detailed instructions, see: START.md"
    exit 0
fi

echo "✅ Configuration files are ready!"
echo ""

# Step 3: Start the application
echo "📋 Step 3: Starting InboxNuke..."
echo ""
echo "This will:"
echo "  • Start PostgreSQL database"
echo "  • Start backend API on port 3001"
echo "  • Start web frontend on port 3000"
echo ""
echo "First startup may take 2-3 minutes to download images and install dependencies..."
echo ""

docker compose up

# Note: This line only runs if user stops docker compose with Ctrl+C
echo ""
echo "👋 InboxNuke has been stopped."
echo ""
echo "To start again, run: docker compose up"
echo "To start in background: docker compose up -d"
