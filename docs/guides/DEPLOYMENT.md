# 🚀 Deployment Guide

> Complete guide for deploying DramaBox across **development, staging, and production** environments

---

## Overview

DramaBox deployment spans three components:

- **Backend API** — Node.js/Express application with PostgreSQL
- **Blockchain** — Solidity smart contracts on Theta testnet/mainnet
- **Mobile Apps** — React Native iOS/Android applications

---

## Prerequisites

### Required Services
- **Cloud Provider**: AWS, Google Cloud, or DigitalOcean
- **Container Runtime**: Docker & Docker Compose
- **Database**: PostgreSQL 14+
- **Cache**: Redis 7+
- **Domain**: SSL certificate for HTTPS
- **Payment Gateway**: Zarinpal account for Iranian users
- **Blockchain**: Theta testnet/mainnet credentials

### Required Tools
```bash
# Installation
brew install docker docker-compose node@18 postgres redis git

# Verify installation
docker --version           # Docker 24+
node --version            # v18+
postgres --version        # 14+
redis-cli --version       # 7+
```

---

## Deployment Environments

### Development (Localhost)

**Setup Time**: 5 minutes

```bash
# 1. Clone repository
git clone https://github.com/dramabox/dramabox.git
cd DARAMA-BOX

# 2. Backend setup
cd backend
npm ci
cp env.example .env
# Edit .env with localhost values

# 3. Database migrations
npm run prisma:migrate

# 4. Start backend
npm run dev  # http://localhost:4000

# 5. Blockchain
cd ../blockchain
npm ci
npm run compile
npm run test

# 6. Mobile
cd ../mobile
npm ci
npm run ios         # iOS simulator
npm run android     # Android emulator
```

### Staging (Pre-production)

**Platform**: AWS EC2 + RDS + ElastiCache

**Deployment Time**: 15 minutes

```yaml
# docker-compose.staging.yml
version: '3.9'

services:
  # Backend
  api:
    image: dramabox/api:staging
    environment:
      NODE_ENV: staging
      DATABASE_URL: postgresql://user:pass@rds-staging.amazonaws.com/db
      REDIS_URL: redis://elasticache-staging.amazonaws.com:6379
      JWT_SECRET: ${JWT_SECRET_STAGING}
      BLOCKCHAIN_RPC: https://testnet-rpc.thetatoken.org
    ports:
      - "4000:4000"
    depends_on:
      - postgres
      - redis
    healthcheck:
      test: ["CMD", "curl", "-f", "http://localhost:4000/health"]
      interval: 30s
      timeout: 10s
      retries: 3

  # PostgreSQL
  postgres:
    image: postgres:14-alpine
    environment:
      POSTGRES_DB: dramabox_staging
      POSTGRES_PASSWORD: ${POSTGRES_PASSWORD}
    volumes:
      - postgres_data:/var/lib/postgresql/data
    ports:
      - "5432:5432"

  # Redis
  redis:
    image: redis:7-alpine
    ports:
      - "6379:6379"

volumes:
  postgres_data:
```

**Deployment Steps**:

```bash
# 1. SSH into staging server
ssh -i staging-key.pem ubuntu@staging.dramabox.com

# 2. Pull latest code
git pull origin staging

# 3. Build Docker images
docker build -t dramabox/api:staging ./backend
docker build -t dramabox/blockchain:staging ./blockchain

# 4. Deploy with docker-compose
docker-compose -f docker-compose.staging.yml up -d

# 5. Run migrations
docker exec dramabox-api npm run prisma:migrate:deploy

# 6. Verify deployment
curl http://localhost:4000/health
# Expected: {"success": true, "status": "ok"}
```

### Production (Live)

**Platform**: AWS + CloudFront + Route 53

**Infrastructure**:

```
┌─────────────────────────────────────────────┐
│          Route 53 (DNS)                     │
│      api.dramabox.com                       │
└────────────────────┬────────────────────────┘
                     │
┌────────────────────▼────────────────────────┐
│        CloudFront (CDN)                     │
│   • Caching                                 │
│   • DDoS Protection                         │
│   • SSL Termination                         │
└────────────────────┬────────────────────────┘
                     │
┌────────────────────▼────────────────────────┐
│     Application Load Balancer               │
│   • Traffic Distribution                    │
│   • Health Checks                           │
│   • SSL Certificates                        │
└────────────────────┬────────────────────────┘
                     │
        ┌────────────┼────────────┐
        │            │            │
┌───────▼──┐  ┌──────▼──┐  ┌─────▼───┐
│ API Pod  │  │ API Pod │  │ API Pod │
│   #1     │  │   #2    │  │   #3    │
└──────────┘  └─────────┘  └─────────┘
        │            │            │
        └────────────┼────────────┘
                     │
        ┌────────────┴────────────┐
        │                         │
   ┌────▼───┐          ┌──────────▼──────┐
   │  RDS   │          │  ElastiCache    │
   │  Prod  │          │  Redis Cluster  │
   └────────┘          └─────────────────┘
```

**AWS Architecture**:

```bash
# 1. EC2 Instances (3x t3.large for API)
aws ec2 run-instances \
  --image-id ami-0c55b159cbfafe1f0 \
  --instance-type t3.large \
  --count 3 \
  --key-name prod-key \
  --subnet-id subnet-prod-1a

# 2. RDS PostgreSQL
aws rds create-db-instance \
  --db-instance-identifier dramabox-prod \
  --db-instance-class db.r6i.xlarge \
  --engine postgres \
  --allocated-storage 500 \
  --master-username admin

# 3. ElastiCache Redis
aws elasticache create-cache-cluster \
  --cache-cluster-id dramabox-redis \
  --cache-node-type cache.r6g.xlarge \
  --engine redis \
  --num-cache-nodes 3

# 4. Load Balancer
aws elbv2 create-load-balancer \
  --name dramabox-alb \
  --subnets subnet-prod-1a subnet-prod-1b subnet-prod-1c \
  --scheme internet-facing
```

**Production Deployment Checklist**:

- [ ] Database backups configured (daily, encrypted)
- [ ] SSL certificate installed (wildcard, auto-renewal)
- [ ] Health checks configured (30s intervals)
- [ ] Auto-scaling enabled (2-10 instances, CPU > 70%)
- [ ] Monitoring enabled (CloudWatch, PagerDuty alerts)
- [ ] Log aggregation configured (ELK stack or CloudWatch)
- [ ] Secrets encrypted (AWS Secrets Manager)
- [ ] Rate limiting configured (100 req/min per IP)
- [ ] DDoS protection enabled (AWS Shield)
- [ ] Database replication enabled (multi-AZ)
- [ ] Cache replication enabled (Redis cluster mode)
- [ ] CDN distribution created (CloudFront)
- [ ] CI/CD pipeline tested (GitHub Actions)

---

## Database Deployment

### Initial Setup

```bash
# 1. Create database
createdb dramabox_prod

# 2. Apply migrations
npm run prisma:migrate:deploy

# 3. Seed initial data
npm run seed:prod

# 4. Verify schema
psql dramabox_prod -c "\dt"  # List tables
psql dramabox_prod -c "\d users"  # Inspect users table
```

### Backup Strategy

```bash
# Daily automated backups
0 2 * * * pg_dump dramabox_prod | gzip > /backups/db-$(date +%Y%m%d).sql.gz

# Weekly archive to S3
aws s3 cp /backups/db-*.sql.gz s3://dramabox-backups/weekly/

# Monthly archive to Glacier
aws s3 cp s3://dramabox-backups/weekly/ s3://dramabox-backups/monthly/ \
  --storage-class GLACIER
```

### Database Migrations

```bash
# Create migration
npm run prisma:migrate:dev --name add_users_table

# Review migration
cat prisma/migrations/*/migration.sql

# Deploy to staging
npm run prisma:migrate:deploy --environment staging

# Deploy to production
npm run prisma:migrate:deploy --environment production

# Rollback (if needed)
npm run prisma:migrate:resolve --rolled-back "migration-name"
```

---

## Blockchain Deployment

### Testnet Deployment

```bash
# 1. Compile contracts
cd blockchain
npm run compile

# 2. Deploy to testnet
npx hardhat run scripts/deploy.ts --network testnet

# Output:
# DramaBoxRewards deployed to: 0x1234567890123456789012345678901234567890
# MockERC20 deployed to: 0x0987654321098765432109876543210987654321

# 3. Verify on block explorer
npx hardhat verify \
  --network testnet \
  0x1234567890123456789012345678901234567890 \
  "USDT" "10000000000000000000000000"

# 4. Test contract interaction
npm run test
```

### Mainnet Deployment

```bash
# 1. Update environment
export PRIVATE_KEY="your-prod-key"
export THETA_RPC="https://mainnet-rpc.thetatoken.org"

# 2. Deploy to mainnet
npx hardhat run scripts/deploy.ts --network mainnet

# 3. Verify contracts
# Visit: https://explorer.thetatoken.org/

# 4. Monitor contract
npm run monitor:mainnet

# 5. Update backend config
# Update .env: SMART_CONTRACT_ADDRESS=0x...
# Restart API servers
```

### Contract Upgrades

```bash
# 1. Update contract code
# Edit contracts/DramaBoxRewards.sol

# 2. Deploy proxy upgrade
npm run upgrade:proxy --network mainnet

# 3. Verify upgrade
npx hardhat verify-upgrade --network mainnet

# 4. Test upgraded contract
npm run test:upgrade
```

---

## Mobile Deployment

### iOS Deployment

```bash
# 1. Prerequisites
# - Apple Developer account
# - Xcode 14+
# - Provisioning profiles configured

# 2. Update version
npm version patch  # 1.0.0 -> 1.0.1

# 3. Build release
npm run build:ios:prod

# 4. Archive for App Store
xcodebuild archive \
  -project ios/DramaBox.xcodeproj \
  -scheme DramaBox \
  -configuration Release \
  -derivedDataPath build

# 5. Submit to App Store
xcodebuild -exportArchive \
  -archivePath build/DramaBox.xcarchive \
  -exportOptionsPlist ios/ExportOptions.plist \
  -exportPath ios/build

# 6. Upload to TestFlight
xcrun altool --upload-app \
  --file ios/build/DramaBox.ipa \
  --type ios

# 7. Promote to production
# In App Store Connect: TestFlight → Production
```

### Android Deployment

```bash
# 1. Update version
# Edit mobile/android/app/build.gradle
# versionCode 1 -> 2
# versionName "1.0.0" -> "1.0.1"

# 2. Generate signed APK
cd android
./gradlew bundleRelease -Porg.gradle.project.kotlin.compiler.execution.strategy=in-process

# 3. Generate release keystore
keytool -genkey -v \
  -keystore release.keystore \
  -keyalg RSA \
  -keysize 2048 \
  -validity 10000 \
  -alias dramabox

# 4. Sign APK
jarsigner -verbose -sigalg SHA1withRSA -digestalg SHA1 \
  -keystore release.keystore \
  app/build/outputs/bundle/release/app-release.aab \
  dramabox

# 5. Optimize with zipalign
zipalign -v 4 app-release.aab app-release-aligned.aab

# 6. Upload to Play Store
# In Google Play Console: Release management → Production
```

---

## CI/CD Pipeline

### GitHub Actions Deployment

```yaml
# .github/workflows/deploy.yml
name: Deploy to Production

on:
  push:
    branches: [main]
  pull_request:
    branches: [main]

jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      
      - name: Setup Node
        uses: actions/setup-node@v3
        with:
          node-version: '18'
      
      - name: Build backend
        run: |
          cd backend
          npm ci
          npm run build
          npm run test
      
      - name: Build blockchain
        run: |
          cd blockchain
          npm ci
          npm run compile
          npm run test
      
      - name: Build mobile
        run: |
          cd mobile
          npm ci
          npm run build

  deploy:
    needs: build
    runs-on: ubuntu-latest
    if: github.ref == 'refs/heads/main'
    
    steps:
      - uses: actions/checkout@v3
      
      - name: Deploy to production
        env:
          DEPLOY_KEY: ${{ secrets.DEPLOY_KEY }}
          AWS_ACCESS_KEY: ${{ secrets.AWS_ACCESS_KEY }}
          AWS_SECRET_KEY: ${{ secrets.AWS_SECRET_KEY }}
        run: |
          mkdir -p ~/.ssh
          echo "$DEPLOY_KEY" > ~/.ssh/deploy_key
          chmod 600 ~/.ssh/deploy_key
          ssh-keyscan -H api.dramabox.com >> ~/.ssh/known_hosts
          ssh -i ~/.ssh/deploy_key ubuntu@api.dramabox.com \
            'cd /app && git pull && docker-compose up -d'
```

---

## Monitoring & Alerts

### Application Monitoring

```bash
# CloudWatch metrics
aws cloudwatch put-metric-alarm \
  --alarm-name api-cpu-high \
  --alarm-description "Alert if API CPU > 80%" \
  --metric-name CPUUtilization \
  --namespace AWS/EC2 \
  --statistic Average \
  --period 300 \
  --threshold 80 \
  --comparison-operator GreaterThanThreshold \
  --alarm-actions arn:aws:sns:region:account:topic

# Application logs
aws logs create-log-group --log-group-name dramabox-api
docker run -e AWS_LOGS_GROUP=dramabox-api ... app
```

### Health Checks

```bash
# Endpoint health
GET /health
Response: {
  "success": true,
  "status": "ok",
  "uptime": 86400,
  "database": "connected",
  "redis": "connected",
  "blockchain": "connected"
}

# Database health
SELECT count(*) FROM users;
-- Monitor: connections, query times, replication lag

# Redis health
redis-cli ping
redis-cli info replication
redis-cli info stats
```

### Error Tracking

```bash
# Sentry integration
import * as Sentry from "@sentry/node";

Sentry.init({
  dsn: process.env.SENTRY_DSN,
  environment: process.env.NODE_ENV,
  tracesSampleRate: 1.0,
});

// Automatic error reporting
Sentry.captureException(error);
```

---

## Scaling Strategy

### Horizontal Scaling

```bash
# Auto-scaling group
aws autoscaling create-auto-scaling-group \
  --auto-scaling-group-name api-asg \
  --launch-configuration api-lc \
  --min-size 2 \
  --max-size 10 \
  --desired-capacity 3 \
  --availability-zones us-east-1a us-east-1b us-east-1c

# Scaling policy
aws autoscaling put-scaling-policy \
  --auto-scaling-group-name api-asg \
  --policy-name scale-up \
  --policy-type TargetTrackingScaling \
  --target-tracking-configuration '{...}'
```

### Caching Strategy

```
Request
  ↓
CloudFront (edge cache, 24h)
  ↓
API Gateway
  ↓
Application Cache (Redis, 5m)
  ↓
Database Query
  ↓
(Cache miss penalty: ~100ms)
```

---

## Security Checklist

- [ ] Enable HTTPS/TLS 1.3
- [ ] Configure security headers (HSTS, CSP, X-Frame-Options)
- [ ] Enable database encryption (at-rest, in-transit)
- [ ] Configure firewall rules
- [ ] Enable VPC flow logs
- [ ] Configure WAF rules
- [ ] Enable audit logging
- [ ] Rotate secrets monthly
- [ ] Enable 2FA for admin accounts
- [ ] Configure DDoS protection
- [ ] Enable S3 bucket encryption
- [ ] Enable database backup encryption

---

## Troubleshooting

### Common Issues

**Issue**: API not responding
```bash
# 1. Check container status
docker ps | grep api

# 2. View logs
docker logs dramabox-api

# 3. Check database connection
psql $DATABASE_URL -c "SELECT 1"

# 4. Check Redis connection
redis-cli ping

# 5. Restart container
docker restart dramabox-api
```

**Issue**: Database migration failed
```bash
# 1. Check migration status
npm run prisma:migrate:status

# 2. View failed migration
ls prisma/migrations/ | tail -1

# 3. Repair migration
npm run prisma:migrate:resolve --rolled-back migration-name
npm run prisma:migrate:deploy
```

**Issue**: Smart contract deployment failed
```bash
# 1. Check balance
npx hardhat run scripts/check-balance.ts

# 2. Check network connection
curl https://testnet-rpc.thetatoken.org

# 3. View deployment logs
cat deployments.log

# 4. Retry deployment
npx hardhat run scripts/deploy.ts --network testnet --reset
```

---

## Rollback Procedures

### Backend Rollback

```bash
# 1. Identify previous working version
git log --oneline backend/ | head -5

# 2. Create rollback deployment
git revert abc123def456
git push origin main

# 3. CI/CD automatically deploys previous version

# 4. Verify deployment
curl https://api.dramabox.com/health
```

### Database Rollback

```bash
# 1. List available backups
aws s3 ls s3://dramabox-backups/

# 2. Restore from backup
aws s3 cp s3://dramabox-backups/db-20251126.sql.gz .
gunzip db-20251126.sql.gz
psql dramabox_prod < db-20251126.sql

# 3. Verify data
psql dramabox_prod -c "SELECT count(*) FROM users;"
```

---

## See Also

- [Environment Configuration](ENVIRONMENT.md)
- [Monitoring & Alerts](MONITORING.md)
- [Security Practices](SECURITY.md)
- [Troubleshooting Guide](../guides/TROUBLESHOOTING.md)
- [Quick Start](QUICK_START.md)
