#!/bin/bash

echo "🚀 Setting up InboxNuke..."

# Install root dependencies
echo "📦 Installing root dependencies..."
npm install

# Install API dependencies
echo "📦 Installing API dependencies..."
cd apps/api
npm install
cd ../..

# Install web dependencies
echo "📦 Installing web dependencies..."
cd apps/web
npm install
cd ../..

# Copy environment files
echo "📝 Creating environment files..."
if [ ! -f apps/api/.env ]; then
  cp apps/api/.env.example apps/api/.env
  echo "✅ Created apps/api/.env (please edit with your credentials)"
fi

if [ ! -f apps/web/.env.local ]; then
  cp apps/web/.env.local.example apps/web/.env.local
  echo "✅ Created apps/web/.env.local (please edit with your credentials)"
fi

# Generate encryption key
echo "🔐 Generating encryption key..."
ENCRYPTION_KEY=$(node -e "console.log(require('crypto').randomBytes(32).toString('hex'))")
echo "Your encryption key: $ENCRYPTION_KEY"
echo "Add this to apps/api/.env as ENCRYPTION_KEY"

echo ""
echo "✅ Setup complete!"
echo ""
echo "Next steps:"
echo "1. Edit apps/api/.env with your database URL and Clerk secret key"
echo "2. Edit apps/web/.env.local with your Clerk publishable key"
echo "3. Run 'cd apps/api && npm run db:push' to set up the database"
echo "4. Run 'npm run dev' from the root directory to start both servers"
