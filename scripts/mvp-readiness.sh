#!/bin/bash

# DramaBox MVP Readiness Script
# Automates Day 1 security & verification checks
# Run from repo root: bash scripts/mvp-readiness.sh

set -e  # Exit on error

echo "🚀 DramaBox MVP Readiness Checker"
echo "=================================="
echo ""

REPO_ROOT="/Users/elnaz/DARAMA-BOX"
cd "$REPO_ROOT" || exit 1

# Color codes
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# 1. Check if .env is tracked in git
echo "📋 Step 1: Checking .env in git history..."
if git log --all --name-only | grep -q "backend/.env"; then
    echo -e "${RED}❌ WARNING: .env found in git history!${NC}"
    echo "   Run: git rm --cached backend/.env && git commit -m 'Remove .env from tracking'"
else
    echo -e "${GREEN}✅ .env not in git tracking${NC}"
fi
echo ""

# 2. Check .gitignore exists
echo "📋 Step 2: Checking .gitignore..."
if [ -f .gitignore ]; then
    if grep -q "\.env" .gitignore; then
        echo -e "${GREEN}✅ .gitignore contains .env${NC}"
    else
        echo -e "${RED}❌ .env not in .gitignore${NC}"
    fi
else
    echo -e "${RED}❌ .gitignore not found${NC}"
fi
echo ""

# 3. Check Node.js version
echo "📋 Step 3: Checking Node.js version..."
NODE_VERSION=$(node -v | cut -d'v' -f2 | cut -d'.' -f1)
if [ "$NODE_VERSION" -ge 18 ]; then
    echo -e "${GREEN}✅ Node.js version $(node -v)${NC}"
else
    echo -e "${RED}❌ Node.js 18+ required (current: $(node -v))${NC}"
    exit 1
fi
echo ""

# 4. Check backend builds
echo "📋 Step 4: Checking backend build..."
cd "$REPO_ROOT/backend" || exit 1

if [ ! -d node_modules ]; then
    echo "   Installing dependencies (first time)..."
    npm ci --silent > /dev/null 2>&1 || npm install --silent > /dev/null 2>&1
fi

if npm run build > /dev/null 2>&1; then
    echo -e "${GREEN}✅ Backend builds successfully${NC}"
else
    echo -e "${RED}❌ Backend build failed${NC}"
    echo "   Run: cd backend && npm ci && npm run build"
    exit 1
fi
echo ""

# 5. Check smart contract compiles
echo "📋 Step 5: Checking smart contract..."
cd "$REPO_ROOT/blockchain" || exit 1

if [ ! -d node_modules ]; then
    echo "   Installing dependencies (first time)..."
    npm ci --silent > /dev/null 2>&1 || npm install --silent > /dev/null 2>&1
fi

if npx hardhat compile 2>&1 | grep -q "Compiled"; then
    echo -e "${GREEN}✅ Smart contract compiles successfully${NC}"
else
    echo -e "${RED}❌ Smart contract compilation failed${NC}"
    exit 1
fi
echo ""

# 6. Check env files
echo "📋 Step 6: Checking environment files..."
if [ -f "$REPO_ROOT/backend/env.example" ]; then
    echo -e "${GREEN}✅ backend/env.example exists${NC}"
else
    echo -e "${YELLOW}⚠️  backend/env.example not found${NC}"
fi

if [ -f "$REPO_ROOT/backend/.env" ]; then
    echo -e "${YELLOW}⚠️  backend/.env exists (make sure secrets are rotated)${NC}"
else
    echo -e "${GREEN}✅ backend/.env not in working directory${NC}"
fi
echo ""

# 7. Check critical dependencies
echo "📋 Step 7: Checking dependencies..."
cd "$REPO_ROOT/backend" || exit 1

DEPS=("@prisma/client" "express" "ethers" "zod" "jest" "supertest")
MISSING=0

for dep in "${DEPS[@]}"; do
    if npm ls "$dep" > /dev/null 2>&1; then
        echo -e "  ${GREEN}✅${NC} $dep"
    else
        echo -e "  ${RED}❌${NC} $dep (missing)"
        MISSING=$((MISSING + 1))
    fi
done

if [ $MISSING -eq 0 ]; then
    echo -e "${GREEN}✅ All critical dependencies present${NC}"
else
    echo -e "${RED}❌ $MISSING dependencies missing${NC}"
fi
echo ""

# 8. Summary
echo "=================================="
echo "📊 MVP Readiness Summary"
echo "=================================="
echo ""
echo "✅ Ready for:"
echo "  • Backend development & testing"
echo "  • Smart contract development"
echo "  • Local demo setup"
echo ""
echo "⚠️  Next steps:"
echo "  1. Remove .env from git history (if needed)"
echo "  2. Rotate JWT & blockchain secrets"
echo "  3. Set up database (docker-compose up)"
echo "  4. Run tests (npm test)"
echo "  5. Deploy contract to Mumbai testnet"
echo ""
echo "📖 See MVP_READINESS_ACTION_PLAN.md for detailed steps"
echo ""

cd "$REPO_ROOT" || exit 1
