#!/bin/sh
# Entrypoint script for the backend container
# Runs Prisma migrations, optionally seeds, then starts the server

set -e

echo "🔄 Running Prisma migrations..."
npx prisma migrate deploy

# Only seed if SEED_DB=true (set this the first time you deploy)
if [ "$SEED_DB" = "true" ]; then
  echo "🌱 Seeding database..."
  npx ts-node /app/prisma/seed.ts
fi

echo "🚀 Starting backend server..."
exec node dist/index.js
