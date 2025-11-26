# ⚡ Quick Start Guide

> Get DramaBox running locally in **5 minutes** — complete setup instructions

---

## Prerequisites

- Node.js 18+ LTS
- npm or yarn
- PostgreSQL 14+ (or Docker)
- Redis 7+ (or Docker)
- Git

---

## Installation Steps

### Step 1: Clone Repository

```bash
git clone https://github.com/yourusername/DARAMA-BOX.git
cd DARAMA-BOX
```

### Step 2: Setup Backend

```bash
cd backend

# Install dependencies
npm ci

# Copy environment file
cp env.example .env

# Edit .env with your values
# DATABASE_URL=postgresql://user:password@localhost:5432/dramabox
# JWT_SECRET=your-secret-key
# POLYGON_RPC_URL=https://rpc-mumbai.maticvigil.com

# Generate Prisma client
npm run prisma:generate

# Run migrations
npm run prisma:migrate

# Start development server
npm run dev
```

**Backend is now running at:** `http://localhost:4000`

### Step 3: Setup Blockchain (Optional for Demo)

```bash
cd blockchain

# Install dependencies
npm ci

# Create .env file
cp .env.example .env

# Run tests
npm test

# To deploy contracts locally:
npx hardhat compile
npx hardhat node  # In another terminal
npx hardhat run scripts/deploy.ts --network localhost
```

### Step 4: Setup Mobile App

```bash
cd mobile

# Install dependencies
npm ci

# Update API URL in src/services/api/apiClient.ts
# Change API_BASE_URL to http://localhost:4000/api/v1 for dev

# Run on iOS
npm run ios

# Or run on Android
npm run android
```

---

## Verify Installation

### Test Backend API

```bash
# In a new terminal
curl http://localhost:4000/api/v1/health

# Response:
# {"status":"ok"}
```

### Test Admin Login

```bash
curl -X POST http://localhost:4000/api/v1/admin/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@dramabox.com",
    "password": "admin123"
  }'
```

### Run Tests

```bash
# Backend tests
cd backend && npm test

# Blockchain tests
cd blockchain && npm test

# Mobile type check
cd mobile && npm run type-check
```

---

## Common Issues & Solutions

### PostgreSQL Connection Error
```
Error: connect ECONNREFUSED 127.0.0.1:5432

Solution: Start PostgreSQL
# macOS with Homebrew:
brew services start postgresql@14

# Or use Docker:
docker run -d -e POSTGRES_PASSWORD=password \
  -p 5432:5432 postgres:14
```

### Port Already in Use
```
Error: listen EADDRINUSE: address already in use :::4000

Solution: Kill process using port 4000
# macOS/Linux:
lsof -ti:4000 | xargs kill -9

# Or use different port:
PORT=5000 npm run dev
```

### Node Version Mismatch
```
Error: The engine "node" is incompatible

Solution: Install Node 18 LTS
nvm install 18
nvm use 18
```

---

## Next Steps

### 1. Explore the Code
- Backend: `backend/src/` — Service structure
- Mobile: `mobile/src/` — Screen components
- Contracts: `blockchain/contracts/` — Smart contracts

### 2. Read Documentation
- [Architecture Overview](../docs/architecture/ARCHITECTURE.md)
- [API Reference](../docs/api/BACKEND_API.md)
- [Database Schema](../docs/architecture/DATABASE_SCHEMA.md)

### 3. Start Development
```bash
# Create a new feature branch
git checkout -b feature/my-feature

# Make changes
# Test locally
# Commit and push
git push origin feature/my-feature

# Create a Pull Request
```

### 4. View Admin Dashboard
- Open browser to `http://localhost:3000` (if you set up React dashboard)
- Or use API directly with your JWT token

---

## Development Commands

### Backend
```bash
cd backend

npm run dev          # Start dev server with hot reload
npm test             # Run tests
npm run type-check   # TypeScript validation
npm run lint         # Code linting
npm run build        # Build for production
npm run migrate      # Run database migrations
```

### Blockchain
```bash
cd blockchain

npm test                              # Run tests
npx hardhat compile                   # Compile contracts
npx hardhat node                      # Start local blockchain
npx hardhat run scripts/deploy.ts     # Deploy contracts
```

### Mobile
```bash
cd mobile

npm run type-check   # TypeScript validation
npm run ios          # Run iOS emulator
npm run android      # Run Android emulator
npm test             # Run tests
```

---

## API Testing with cURL

### Register User
```bash
curl -X POST http://localhost:4000/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "password": "password123",
    "country": "IR",
    "language": "fa"
  }'
```

### Login
```bash
curl -X POST http://localhost:4000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "password": "password123"
  }'
```

### Get Series List
```bash
curl -X GET "http://localhost:4000/api/v1/content/series?page=1&language=en" \
  -H "Authorization: Bearer YOUR_TOKEN"
```

### Track Watch
```bash
curl -X POST http://localhost:4000/api/v1/watch/track \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{
    "episodeId": "episode-123",
    "seconds": 300,
    "watchedAt": "2025-11-26T10:00:00Z"
  }'
```

### Get Crypto Balance
```bash
curl -X GET http://localhost:4000/api/v1/crypto/balance \
  -H "Authorization: Bearer YOUR_TOKEN"
```

---

## Database Seed Data

To populate the database with sample data:

```bash
cd backend

# Run seed script
npm run prisma:seed

# This creates:
# - Admin user (admin@dramabox.com / admin123)
# - 10 sample series
# - 50 sample episodes
# - Sample users
```

---

## Troubleshooting

### Still having issues?

1. Check logs:
```bash
# Backend logs
cd backend && npm run dev

# Look for error messages
```

2. Check environment variables:
```bash
# Verify .env file exists and has correct values
cat backend/.env
```

3. Check database connection:
```bash
# Test PostgreSQL connection
psql -U postgres -h localhost -d dramabox
```

4. Check ports:
```bash
# Verify ports are available
lsof -i :4000
lsof -i :5432
lsof -i :6379
```

---

## Docker Setup (Alternative)

If you prefer Docker:

```bash
# Build and run with Docker Compose
docker-compose up -d

# View logs
docker-compose logs -f backend

# Stop
docker-compose down
```

---

## Next: Read the Docs

Once you have everything running:

1. **[Architecture Overview](../docs/architecture/ARCHITECTURE.md)** — Understand the system
2. **[API Documentation](../docs/api/BACKEND_API.md)** — Learn all endpoints
3. **[Mobile Guide](../docs/api/MOBILE_API.md)** — Mobile development
4. **[Roadmap](../docs/roadmap/ROADMAP.md)** — Future features

---

## Support

- **Issues?** Open a GitHub issue
- **Questions?** Check the [FAQ](../docs/guides/FAQ.md)
- **Security concern?** See [SECURITY.md](../docs/guides/SECURITY.md)

---

**Happy coding! 🚀**
