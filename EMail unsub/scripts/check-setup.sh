#!/bin/bash

echo "🔍 Checking InboxNuke setup..."
echo ""

# Check if Docker is installed
if command -v docker &> /dev/null; then
    echo "✅ Docker is installed: $(docker --version)"
else
    echo "❌ Docker is NOT installed"
    echo "   Run: ./install-docker.sh"
    exit 1
fi

# Check if Docker Compose is available
if docker compose version &> /dev/null; then
    echo "✅ Docker Compose is available"
else
    echo "❌ Docker Compose is NOT available"
    exit 1
fi

# Check if Docker daemon is running
if docker ps &> /dev/null; then
    echo "✅ Docker daemon is running"
else
    echo "❌ Docker daemon is NOT running"
    echo "   Run: sudo systemctl start docker"
    echo "   Or: sudo service docker start"
    exit 1
fi

echo ""
echo "📝 Checking configuration files..."

# Check API .env file
if [ -f "apps/api/.env" ]; then
    echo "✅ apps/api/.env exists"
    
    # Check for required variables
    if grep -q "CLERK_SECRET_KEY=\"sk_test_" apps/api/.env; then
        echo "   ✅ CLERK_SECRET_KEY is configured"
    else
        echo "   ⚠️  CLERK_SECRET_KEY needs to be set"
    fi
    
    if grep -q "ENCRYPTION_KEY=\"[a-f0-9]\{64\}\"" apps/api/.env; then
        echo "   ✅ ENCRYPTION_KEY is configured"
    else
        echo "   ⚠️  ENCRYPTION_KEY needs to be generated and set"
        echo "      Run: docker run --rm node:20-alpine node -e \"console.log(require('crypto').randomBytes(32).toString('hex'))\""
    fi
else
    echo "❌ apps/api/.env does NOT exist"
    echo "   Run: cp apps/api/.env.example apps/api/.env"
fi

# Check web .env.local file
if [ -f "apps/web/.env.local" ]; then
    echo "✅ apps/web/.env.local exists"
    
    if grep -q "NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=\"pk_test_" apps/web/.env.local; then
        echo "   ✅ NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY is configured"
    else
        echo "   ⚠️  NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY needs to be set"
    fi
    
    if grep -q "CLERK_SECRET_KEY=\"sk_test_" apps/web/.env.local; then
        echo "   ✅ CLERK_SECRET_KEY is configured"
    else
        echo "   ⚠️  CLERK_SECRET_KEY needs to be set"
    fi
else
    echo "❌ apps/web/.env.local does NOT exist"
    echo "   Run: cp apps/web/.env.local.example apps/web/.env.local"
fi

echo ""
echo "📊 Summary:"
echo ""

# Count issues
ISSUES=0

if ! command -v docker &> /dev/null; then
    ((ISSUES++))
fi

if ! [ -f "apps/api/.env" ]; then
    ((ISSUES++))
fi

if ! [ -f "apps/web/.env.local" ]; then
    ((ISSUES++))
fi

if ! grep -q "CLERK_SECRET_KEY=\"sk_test_" apps/api/.env 2>/dev/null; then
    ((ISSUES++))
fi

if ! grep -q "ENCRYPTION_KEY=\"[a-f0-9]\{64\}\"" apps/api/.env 2>/dev/null; then
    ((ISSUES++))
fi

if [ $ISSUES -eq 0 ]; then
    echo "✅ Everything looks good! You're ready to start."
    echo ""
    echo "Run: docker compose up"
    echo ""
    echo "Then open: http://localhost:3000"
else
    echo "⚠️  Found $ISSUES issue(s) that need attention."
    echo ""
    echo "Please follow the instructions above, then run this script again."
    echo ""
    echo "For detailed setup instructions, see: START.md"
fi
