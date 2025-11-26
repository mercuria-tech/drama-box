# Deployment Guide — DramaBox

Deploy the DramaBox backend, blockchain contracts, and mobile app to production.

---

## Pre-Deployment Checklist

- [ ] All tests pass locally (`npm test`, `npx hardhat test`)
- [ ] No secrets in code (`.env` is in `.gitignore`)
- [ ] Environment variables configured for target environment
- [ ] Database backups in place
- [ ] Blockchain contract audit completed (if mainnet)
- [ ] CI/CD pipeline passing (GitHub Actions)
- [ ] Load testing completed (expected traffic OK)
- [ ] Security checklist from `SECURITY.md` complete
- [ ] Documentation updated

---

## Backend Deployment

### Option 1: AWS ECS (Recommended for MVP)

#### Prerequisites

- AWS account with permissions for ECS, RDS, ElastiCache
- Docker image built and pushed to ECR
- PostgreSQL RDS instance running
- Redis ElastiCache instance running

#### Steps

1. **Create RDS PostgreSQL instance**

```bash
# Via AWS Console or CLI
aws rds create-db-instance \
  --db-instance-identifier dramabox-prod-db \
  --db-instance-class db.t3.micro \
  --engine postgres \
  --master-username admin \
  --master-user-password <STRONG_PASSWORD> \
  --allocated-storage 20
```

2. **Create ElastiCache Redis cluster**

```bash
aws elasticache create-cache-cluster \
  --cache-cluster-id dramabox-prod-redis \
  --cache-node-type cache.t3.micro \
  --engine redis \
  --engine-version 7.0
```

3. **Build & push Docker image**

```bash
cd backend
docker build -f ../docker/Dockerfile.backend -t dramabox-backend:latest .

# Tag for ECR
aws ecr get-login-password --region us-east-1 | docker login --username AWS --password-stdin <ACCOUNT_ID>.dkr.ecr.us-east-1.amazonaws.com

docker tag dramabox-backend:latest <ACCOUNT_ID>.dkr.ecr.us-east-1.amazonaws.com/dramabox-backend:latest
docker push <ACCOUNT_ID>.dkr.ecr.us-east-1.amazonaws.com/dramabox-backend:latest
```

4. **Create ECS task definition** (`ecs-task-definition.json`)

```json
{
  "family": "dramabox-backend",
  "networkMode": "awsvpc",
  "requiresCompatibilities": ["FARGATE"],
  "cpu": "256",
  "memory": "512",
  "containerDefinitions": [
    {
      "name": "dramabox-backend",
      "image": "<ACCOUNT_ID>.dkr.ecr.us-east-1.amazonaws.com/dramabox-backend:latest",
      "portMappings": [
        {
          "containerPort": 3000,
          "hostPort": 3000,
          "protocol": "tcp"
        }
      ],
      "environment": [
        {
          "name": "NODE_ENV",
          "value": "production"
        },
        {
          "name": "PORT",
          "value": "3000"
        }
      ],
      "secrets": [
        {
          "name": "DATABASE_URL",
          "valueFrom": "arn:aws:secretsmanager:us-east-1:<ACCOUNT_ID>:secret:dramabox/db-url"
        },
        {
          "name": "JWT_SECRET",
          "valueFrom": "arn:aws:secretsmanager:us-east-1:<ACCOUNT_ID>:secret:dramabox/jwt-secret"
        }
      ],
      "logConfiguration": {
        "logDriver": "awslogs",
        "options": {
          "awslogs-group": "/ecs/dramabox-backend",
          "awslogs-region": "us-east-1",
          "awslogs-stream-prefix": "ecs"
        }
      }
    }
  ]
}
```

5. **Create ECS service**

```bash
aws ecs create-service \
  --cluster dramabox-prod \
  --service-name dramabox-backend \
  --task-definition dramabox-backend:1 \
  --desired-count 2 \
  --launch-type FARGATE \
  --network-configuration "awsvpcConfiguration={subnets=[subnet-xxx,subnet-yyy],securityGroups=[sg-xxx]}"
```

6. **Setup ALB (Application Load Balancer)**

```bash
# Create target group
aws elbv2 create-target-group \
  --name dramabox-backend-tg \
  --protocol HTTP \
  --port 3000 \
  --vpc-id vpc-xxx

# Create ALB listener
aws elbv2 create-listener \
  --load-balancer-arn arn:aws:elasticloadbalancing:us-east-1:<ACCOUNT_ID>:loadbalancer/app/dramabox-alb/xxx \
  --protocol HTTP \
  --port 80 \
  --default-actions Type=forward,TargetGroupArn=arn:aws:elasticloadbalancing:us-east-1:<ACCOUNT_ID>:targetgroup/dramabox-backend-tg/xxx
```

### Option 2: Google Cloud Run (Simpler, Cheaper for MVP)

#### Prerequisites

- Google Cloud project
- gcloud CLI installed
- Docker image built

#### Steps

```bash
# Authenticate
gcloud auth login
gcloud config set project my-dramabox-project

# Build & push to Artifact Registry
gcloud builds submit --tag us-central1-docker.pkg.dev/my-project/dramabox/backend

# Deploy to Cloud Run
gcloud run deploy dramabox-backend \
  --image us-central1-docker.pkg.dev/my-project/dramabox/backend \
  --platform managed \
  --region us-central1 \
  --memory 512Mi \
  --cpu 1 \
  --set-env-vars NODE_ENV=production \
  --set-env-vars DATABASE_URL=... \
  --set-env-vars JWT_SECRET=...
```

### Option 3: Digital Ocean App Platform

```bash
# Push code to GitHub
git push origin main

# Configure doctl
doctl auth init

# Deploy (via app.yaml)
doctl apps create --spec app.yaml
```

**app.yaml:**

```yaml
name: dramabox
services:
- name: backend
  github:
    repo: yourusername/DARAMA-BOX
    branch: main
  source_dir: backend
  build_command: npm install && npm run build
  run_command: npm start
  http_port: 3000
  envs:
  - key: NODE_ENV
    value: production
  - key: DATABASE_URL
    scope: RUN_AND_BUILD_TIME
  - key: JWT_SECRET
    scope: RUN_AND_BUILD_TIME
databases:
- name: postgres-db
  engine: PG
  production: true
  version: "14"
```

---

## Database Migration

### Before First Deployment

```bash
cd backend

# Run migrations (applies schema)
npm run prisma:migrate -- --name initial

# Seed test data (optional)
npm run prisma:seed
```

### Subsequent Deployments

```bash
# Prisma auto-applies pending migrations on deployment
# But verify locally first:
npm run prisma:migrate -- --preview
```

---

## Blockchain Contract Deployment

### Polygon Mumbai Testnet (Staging)

```bash
cd blockchain

# Set environment
export POLYGON_MUMBAI_RPC_URL=https://alchemy.com/...
export PRIVATE_KEY=0x...  # Test wallet key, NOT production
export USDT_ADDRESS=0x... # USDT on Mumbai

# Deploy
npx hardhat run scripts/deploy.ts --network polygonMumbai

# Output: Deployed contract address → copy to backend .env
# REWARDS_CONTRACT_ADDRESS=0x...

# Verify on block explorer
npx hardhat run scripts/verify.ts --network polygonMumbai --contract-address 0x...
```

### Polygon Mainnet (Production)

**⚠️ Before deploying to mainnet:**

1. [ ] Contract audit completed
2. [ ] Test contract fully on Mumbai testnet
3. [ ] Funds secured in wallet (gas costs + initial USDT for rewards)
4. [ ] Multisig or timelock setup for owner functions
5. [ ] Disaster recovery plan documented

```bash
cd blockchain

# Extremely secure: use hardware wallet or AWS KMS
export POLYGON_MAINNET_RPC_URL=https://alchemy.com/...
export PRIVATE_KEY=... # NEVER commit this

# Deploy
npx hardhat run scripts/deploy.ts --network polygon

# Output: Contract address
# Store in secure secrets manager (AWS Secrets Manager, HashiCorp Vault)

# Verify
npx hardhat run scripts/verify.ts --network polygon --contract-address 0x...

# Update backend with mainnet contract address
```

---

## Mobile App Deployment

### iOS (App Store)

1. **Configure in Xcode**

```bash
cd mobile/ios
open DramaBox.xcworkspace
```

- Set Team ID (Apple Developer account)
- Set Bundle ID: `com.dramabox.app`
- Set version & build number

2. **Create archive**

```
Product → Archive → Validate App → Distribute App
```

3. **Submit to App Store Connect**

- Wait for review (3-5 days)
- Respond to any feedback
- Publish when approved

### Android (Google Play)

1. **Generate signed APK**

```bash
cd mobile/android
./gradlew bundleRelease
```

2. **Upload to Google Play Console**

- Navigate to: Google Play Console → Release
- Upload AAB (Android App Bundle)
- Fill store listing (screenshots, description)
- Set price (free)
- Submit for review

3. **Wait for review** (24-48 hours)

---

## Environment Variables (Production)

**Backend (.env):**

```bash
NODE_ENV=production
DATABASE_URL=postgresql://user:pass@prod-db-instance:5432/dramabox
REDIS_URL=redis://prod-redis-instance:6379
JWT_SECRET=<64-char random string>
JWT_EXPIRY=30d
BCRYPT_SALT_ROUNDS=12

POLYGON_MAINNET_RPC_URL=https://alchemy.com/...
BLOCKCHAIN_PRIVATE_KEY=<0x... from secure vault>
REWARDS_CONTRACT_ADDRESS=0x...

ZARINPAL_MERCHANT_ID=<from Zarinpal dashboard>
STRIPE_SECRET_KEY=<from Stripe dashboard>
IYZICO_API_KEY=<from iyzico dashboard>

APP_URL=https://api.dramabox.com
CORS_ORIGIN=https://dramabox.app

SENTRY_DSN=<from Sentry>
LOG_LEVEL=info
```

**Blockchain (.env):**

```bash
POLYGON_MAINNET_RPC_URL=https://alchemy.com/...
PRIVATE_KEY=<from secure vault — NEVER hardcode>
USDT_ADDRESS=0xc2132D05D31c914a87C6611C10748AEb04B58e8F (Polygon mainnet)
ETHERSCAN_API_KEY=<for contract verification>
```

**Mobile (src/services/api/apiClient.ts):**

```typescript
const API_BASE_URL = __DEV__ 
  ? 'http://localhost:3000/api/v1'
  : 'https://api.dramabox.com/api/v1';
```

---

## Monitoring & Logging

### Datadog (Recommended)

```bash
# Install agent in ECS task
# Log backend errors and API metrics

# Configure in backend:
npm install --save dd-trace
```

### Sentry (Error tracking)

```bash
npm install --save @sentry/node

# In server.ts:
import * as Sentry from '@sentry/node';
Sentry.init({ dsn: process.env.SENTRY_DSN });
```

### CloudWatch / ELK (Logging)

- Backend logs to stdout (picked up by CloudWatch)
- Configure log retention (14 days for dev, 90 days for prod)

---

## Rollback Plan

If deployment fails or issues discovered:

```bash
# Option 1: Revert to previous image
aws ecs update-service \
  --cluster dramabox-prod \
  --service dramabox-backend \
  --force-new-deployment

# Option 2: Roll back database migration
npm run prisma:migrate:resolve -- --rolled-back <migration-name>

# Option 3: Update contract address in backend if contract issue
# Edit backend env variable, redeploy
```

---

## Post-Deployment Verification

1. [ ] **API health check**

```bash
curl -X GET https://api.dramabox.com/api/v1/health
# Should return: { "status": "ok", "timestamp": "..." }
```

2. [ ] **Database connectivity**

```bash
# Backend logs should show successful connection
```

3. [ ] **Blockchain contract accessible**

```bash
# Test claim endpoint:
curl -X POST https://api.dramabox.com/api/v1/crypto/claim \
  -H "Authorization: Bearer <test-token>" \
  -d '{"amount": 1.5}'
```

4. [ ] **Payment gateway integration**

```bash
# Test Zarinpal request (staging credentials)
```

5. [ ] **Mobile app connectivity**

- Open app on test device
- Login, watch episode, verify balance updates
- Claim crypto, verify blockchain transaction

---

## Disaster Recovery

### Database Backup

```bash
# Automated: RDS backup (every 24 hours)
# Manual backup:
aws rds create-db-snapshot \
  --db-instance-identifier dramabox-prod-db \
  --db-snapshot-identifier dramabox-backup-2025-11-26
```

### Restore from backup

```bash
aws rds restore-db-instance-from-db-snapshot \
  --db-instance-identifier dramabox-prod-db-restored \
  --db-snapshot-identifier dramabox-backup-2025-11-26
```

### Secrets Recovery

- Use AWS Secrets Manager versioning
- Store encryption key in cold storage
- Test recovery quarterly

---

## Contacts & Escalation

- **Infrastructure lead:** [name] ([email])
- **Database admin:** [name] ([email])
- **Blockchain lead:** [name] ([email])
- **On-call rotation:** [Slack #on-call]

---

**Last updated:** November 26, 2025  
**Next review:** December 26, 2025 (monthly)
