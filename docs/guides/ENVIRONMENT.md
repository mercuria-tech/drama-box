# ⚙️ Environment Configuration

> Complete reference for **50+ environment variables** across all DramaBox components

---

## Overview

DramaBox uses environment variables for configuration across three environments:

- **Development** — Local development with defaults
- **Staging** — Pre-production testing with real services
- **Production** — Live environment with hardened security

---

## Backend Environment Variables

### Application Config

```bash
# Node environment
NODE_ENV=development                    # development | staging | production

# Server configuration
PORT=4000                               # API server port
API_URL=http://localhost:4000/api/v1   # Full API URL (used by clients)
HOST=0.0.0.0                           # Host to bind to
```

### Database

```bash
# PostgreSQL connection
DATABASE_URL=postgresql://user:password@localhost:5432/dramabox_dev
POSTGRES_HOST=localhost
POSTGRES_PORT=5432
POSTGRES_USER=postgres
POSTGRES_PASSWORD=secure_password
POSTGRES_DB=dramabox_dev

# Connection pooling
DB_POOL_MIN=2
DB_POOL_MAX=10
DB_IDLE_TIMEOUT=30000
```

### Redis

```bash
# Redis connection
REDIS_URL=redis://localhost:6379
REDIS_HOST=localhost
REDIS_PORT=6379
REDIS_PASSWORD=                         # Leave empty for development
REDIS_DB=0

# Cache configuration
CACHE_TTL=300                          # Cache TTL in seconds
SESSION_TIMEOUT=3600                   # Session timeout in seconds
```

### JWT & Authentication

```bash
# JWT secrets (use strong random values in production)
JWT_SECRET=your_jwt_secret_key_123456789
JWT_REFRESH_SECRET=your_refresh_secret_key_987654321
JWT_EXPIRY=3600                        # Access token expiry (seconds)
JWT_REFRESH_EXPIRY=604800              # Refresh token expiry (seconds)

# Admin credentials (staging only, never in production)
ADMIN_EMAIL=admin@dramabox.com
ADMIN_PASSWORD=secure_password_123
```

### Blockchain & Web3

```bash
# Theta blockchain
BLOCKCHAIN_NETWORK=testnet             # testnet | mainnet
BLOCKCHAIN_RPC=https://testnet-rpc.thetatoken.org
BLOCKCHAIN_CHAIN_ID=365                # Theta testnet ID

# Smart contract deployment
SMART_CONTRACT_ADDRESS=0x1234567890123456789012345678901234567890
USDT_CONTRACT_ADDRESS=0x0987654321098765432109876543210987654321

# Blockchain wallet
BLOCKCHAIN_PRIVATE_KEY=your_private_key_hex
BLOCKCHAIN_ACCOUNT_ADDRESS=0xYourAddressHere

# Gas configuration
GAS_PRICE=1000000000                   # Gas price in wei
GAS_LIMIT=500000                       # Max gas per transaction
```

### Email & Notifications

```bash
# Email service (Nodemailer example)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=noreply@dramabox.com
SMTP_PASSWORD=smtp_app_password
SMTP_FROM=DramaBox <noreply@dramabox.com>
SMTP_TLS=true

# Alternative: SendGrid
SENDGRID_API_KEY=SG.xxxxxxxxxxxxxxxxxxxxxxxxxxxxx
SENDGRID_FROM=noreply@dramabox.com
```

### Payment Gateways

```bash
# Zarinpal (Iranian payment gateway)
ZARINPAL_MERCHANT_ID=xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx
ZARINPAL_API_KEY=zarinpal_api_key_here
ZARINPAL_CALLBACK_URL=https://api.dramabox.com/api/v1/monetization/payment/callback

# PayPal (future support)
PAYPAL_CLIENT_ID=xxxxxxxxxxxxxxxxxxxxx
PAYPAL_CLIENT_SECRET=xxxxxxxxxxxxxxxxxxxxx
PAYPAL_MODE=sandbox                    # sandbox | live
```

### Logging & Monitoring

```bash
# Logging
LOG_LEVEL=debug                        # debug | info | warn | error
LOG_FORMAT=json                        # json | text
LOG_FILE=./logs/app.log

# Error tracking (Sentry)
SENTRY_DSN=https://key@sentry.io/project-id
SENTRY_ENVIRONMENT=development
SENTRY_TRACES_SAMPLE_RATE=0.1

# Performance monitoring
DATADOG_API_KEY=xxxxxxxxxxxxxxxxxxxxx
DATADOG_SITE=datadoghq.com
```

### Security & CORS

```bash
# CORS configuration
CORS_ORIGIN=http://localhost:3000,https://dramabox.com
CORS_CREDENTIALS=true

# Security headers
SECURE_HEADERS=true
HSTS_MAX_AGE=31536000
CONTENT_SECURITY_POLICY="default-src 'self'"

# Rate limiting
RATE_LIMIT_WINDOW=60000                # Window in milliseconds
RATE_LIMIT_MAX_REQUESTS=100            # Max requests per window

# HTTPS & TLS
HTTPS_CERT_PATH=/etc/ssl/certs/cert.pem
HTTPS_KEY_PATH=/etc/ssl/private/key.pem
```

### External Services

```bash
# AWS
AWS_REGION=us-east-1
AWS_ACCESS_KEY_ID=AKIA...
AWS_SECRET_ACCESS_KEY=...
AWS_BUCKET_NAME=dramabox-uploads
AWS_BUCKET_REGION=us-east-1

# File upload
UPLOAD_DIR=./uploads
MAX_FILE_SIZE=104857600               # 100MB in bytes
ALLOWED_MIME_TYPES=image/jpeg,image/png,video/mp4

# CDN
CDN_URL=https://cdn.dramabox.com
CDN_PURGE_KEY=xxxxxxxxxxxxx
```

### Feature Flags

```bash
# Feature enablement
FEATURE_PREMIUM_ENABLED=true
FEATURE_REFERRAL_ENABLED=true
FEATURE_CRYPTO_ENABLED=true
FEATURE_ANALYTICS_ENABLED=true
FEATURE_SOCIAL_LOGIN_ENABLED=false    # Coming soon

# Beta features
BETA_NFT_INTEGRATION=false
BETA_CREATOR_TOOLS=false
```

---

## Backend .env.example

```bash
# Complete backend configuration template

# ============================================
# Application
# ============================================
NODE_ENV=development
PORT=4000
API_URL=http://localhost:4000/api/v1
HOST=0.0.0.0

# ============================================
# Database
# ============================================
DATABASE_URL=postgresql://postgres:password@localhost:5432/dramabox_dev
POSTGRES_HOST=localhost
POSTGRES_PORT=5432
POSTGRES_USER=postgres
POSTGRES_PASSWORD=password
POSTGRES_DB=dramabox_dev
DB_POOL_MIN=2
DB_POOL_MAX=10

# ============================================
# Cache
# ============================================
REDIS_URL=redis://localhost:6379
REDIS_HOST=localhost
REDIS_PORT=6379
REDIS_PASSWORD=
REDIS_DB=0
CACHE_TTL=300

# ============================================
# Authentication
# ============================================
JWT_SECRET=your_jwt_secret_key_change_me_in_production
JWT_REFRESH_SECRET=your_refresh_secret_key_change_me_in_production
JWT_EXPIRY=3600
JWT_REFRESH_EXPIRY=604800
ADMIN_EMAIL=admin@dramabox.com
ADMIN_PASSWORD=change_me_in_production

# ============================================
# Blockchain
# ============================================
BLOCKCHAIN_NETWORK=testnet
BLOCKCHAIN_RPC=https://testnet-rpc.thetatoken.org
BLOCKCHAIN_CHAIN_ID=365
SMART_CONTRACT_ADDRESS=0x
USDT_CONTRACT_ADDRESS=0x
BLOCKCHAIN_PRIVATE_KEY=
BLOCKCHAIN_ACCOUNT_ADDRESS=0x

# ============================================
# Email
# ============================================
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=noreply@dramabox.com
SMTP_PASSWORD=
SMTP_FROM=DramaBox <noreply@dramabox.com>

# ============================================
# Payments
# ============================================
ZARINPAL_MERCHANT_ID=
ZARINPAL_API_KEY=
ZARINPAL_CALLBACK_URL=http://localhost:4000/api/v1/monetization/payment/callback

# ============================================
# Logging
# ============================================
LOG_LEVEL=debug
LOG_FORMAT=json
SENTRY_DSN=

# ============================================
# Security
# ============================================
CORS_ORIGIN=http://localhost:3000
RATE_LIMIT_WINDOW=60000
RATE_LIMIT_MAX_REQUESTS=100

# ============================================
# AWS
# ============================================
AWS_REGION=us-east-1
AWS_ACCESS_KEY_ID=
AWS_SECRET_ACCESS_KEY=
AWS_BUCKET_NAME=dramabox-uploads

# ============================================
# Features
# ============================================
FEATURE_PREMIUM_ENABLED=true
FEATURE_REFERRAL_ENABLED=true
FEATURE_CRYPTO_ENABLED=true
```

---

## Mobile Environment Variables

### React Native Config

```bash
# API configuration
REACT_APP_API_URL=http://localhost:4000/api/v1
REACT_APP_API_TIMEOUT=30000

# Environment
REACT_APP_ENV=development               # development | staging | production

# Analytics
REACT_APP_AMPLITUDE_KEY=
REACT_APP_MIXPANEL_TOKEN=

# Third-party services
REACT_APP_SENTRY_DSN=
REACT_APP_FIREBASE_CONFIG='{...}'

# Feature flags
REACT_APP_FEATURE_PREMIUM=true
REACT_APP_FEATURE_REFERRAL=true
REACT_APP_FEATURE_CRYPTO=true
```

### iOS-Specific Config

```bash
# In ios/Config.xcconfig
API_URL = http://localhost:4000/api/v1
API_TIMEOUT = 30000
BUNDLE_ID = com.dramabox.app
TEAM_ID = XXXXX
PROVISIONING_PROFILE = com.dramabox.app

# CocoaPods
PODS_ROOT = $(SRCROOT)/Pods
PODS_TARGET_SRCROOT = $(PODS_ROOT)/...
```

### Android-Specific Config

```bash
# In android/app/build.gradle
android {
  buildTypes {
    debug {
      buildConfigField "String", "API_URL", "\"http://localhost:4000/api/v1\""
    }
    release {
      buildConfigField "String", "API_URL", "\"https://api.dramabox.com/api/v1\""
    }
  }
}
```

---

## Blockchain Environment Variables

### Hardhat Configuration

```bash
# Network RPC URLs
TESTNET_RPC_URL=https://testnet-rpc.thetatoken.org
MAINNET_RPC_URL=https://mainnet-rpc.thetatoken.org

# Deployment account
PRIVATE_KEY=0x...
DEPLOYER_ADDRESS=0x...

# Contract addresses (for upgrades)
PROXY_ADDRESS=0x...
USDT_ADDRESS=0x...

# Etherscan (for verification)
ETHERSCAN_API_KEY=

# Gas configuration
GAS_PRICE=1000000000
GAS_LIMIT=5000000
```

---

## Environment-Specific Configurations

### Development (.env.development)

```bash
NODE_ENV=development
PORT=4000
DATABASE_URL=postgresql://postgres:password@localhost:5432/dramabox_dev
REDIS_URL=redis://localhost:6379
JWT_SECRET=dev-secret-key-123
BLOCKCHAIN_NETWORK=testnet
LOG_LEVEL=debug
CORS_ORIGIN=http://localhost:3000,http://localhost:3001
```

### Staging (.env.staging)

```bash
NODE_ENV=staging
PORT=4000
DATABASE_URL=postgresql://staging_user:staging_pass@rds-staging.amazonaws.com/dramabox_staging
REDIS_URL=redis://elasticache-staging.amazonaws.com:6379
JWT_SECRET=${STAGING_JWT_SECRET}
BLOCKCHAIN_NETWORK=testnet
LOG_LEVEL=info
CORS_ORIGIN=https://staging.dramabox.com
SENTRY_DSN=https://key@sentry.io/staging-project
```

### Production (.env.production)

```bash
NODE_ENV=production
PORT=4000
DATABASE_URL=postgresql://prod_user:prod_pass@rds-prod.amazonaws.com/dramabox
REDIS_URL=redis://elasticache-prod.amazonaws.com:6379
JWT_SECRET=${PROD_JWT_SECRET}
BLOCKCHAIN_NETWORK=mainnet
LOG_LEVEL=warn
CORS_ORIGIN=https://api.dramabox.com,https://app.dramabox.com
SENTRY_DSN=https://key@sentry.io/prod-project
```

---

## Loading Environment Variables

### Node.js Backend

```typescript
import dotenv from 'dotenv';

// Load environment variables
dotenv.config({
  path: `.env.${process.env.NODE_ENV || 'development'}`
});

// Access variables
const apiPort = process.env.PORT || 4000;
const databaseUrl = process.env.DATABASE_URL;

// Validate required variables
const requiredVars = ['JWT_SECRET', 'DATABASE_URL', 'REDIS_URL'];
for (const variable of requiredVars) {
  if (!process.env[variable]) {
    throw new Error(`Missing required environment variable: ${variable}`);
  }
}
```

### React Native Mobile

```typescript
// react-native-config
import Config from 'react-native-config';

const API_URL = Config.API_URL;
const API_TIMEOUT = parseInt(Config.API_TIMEOUT);
const ENV = Config.REACT_APP_ENV;
```

### Docker Compose

```yaml
services:
  api:
    environment:
      - NODE_ENV=staging
      - DATABASE_URL=postgresql://user:pass@postgres:5432/db
      - REDIS_URL=redis://redis:6379
      - JWT_SECRET=${JWT_SECRET}
    env_file:
      - .env.staging
```

---

## Secrets Management

### AWS Secrets Manager

```bash
# Store secrets
aws secretsmanager create-secret \
  --name dramabox/prod/jwt-secret \
  --secret-string "your-secret-value"

# Retrieve secrets
aws secretsmanager get-secret-value \
  --secret-id dramabox/prod/jwt-secret

# Rotate secrets
aws secretsmanager rotate-secret \
  --secret-id dramabox/prod/jwt-secret \
  --rotation-rules AutomaticallyAfterDays=30
```

### GitHub Actions Secrets

```bash
# Set secret in GitHub
gh secret set JWT_SECRET --body "your-secret-value"

# Use in workflow
env:
  JWT_SECRET: ${{ secrets.JWT_SECRET }}
```

### Local Development Secrets

```bash
# Create .env.local (never commit to git)
echo ".env.local" >> .gitignore
cp .env.example .env.local
# Edit .env.local with your secrets
```

---

## Validation & Best Practices

### Required Variables Checklist

```bash
# Authentication
[ ] JWT_SECRET (32+ characters)
[ ] JWT_REFRESH_SECRET (32+ characters)

# Database
[ ] DATABASE_URL (valid connection string)
[ ] POSTGRES_PASSWORD (strong password)

# Redis
[ ] REDIS_URL (valid connection string)

# Blockchain
[ ] BLOCKCHAIN_RPC (valid RPC endpoint)
[ ] BLOCKCHAIN_PRIVATE_KEY (valid hex key)
[ ] SMART_CONTRACT_ADDRESS (valid contract address)

# Payment
[ ] ZARINPAL_MERCHANT_ID (if payments enabled)
[ ] ZARINPAL_API_KEY (if payments enabled)

# Email
[ ] SMTP_HOST (SMTP server)
[ ] SMTP_PASSWORD (app password)

# Logging
[ ] SENTRY_DSN (if error tracking enabled)
```

### Security Best Practices

✅ **Do**:
- Use strong random values for secrets (32+ characters)
- Store secrets in AWS Secrets Manager or GitHub Secrets
- Rotate secrets every 90 days
- Use different secrets per environment
- Enable encryption at rest for sensitive data
- Log access to secrets

❌ **Don't**:
- Commit .env files to Git
- Use same secret across environments
- Share secrets in chat or email
- Hard-code secrets in code
- Log sensitive values
- Use weak/predictable secrets

---

## Environment Variables by Module

### Auth Module
- JWT_SECRET
- JWT_REFRESH_SECRET
- JWT_EXPIRY
- ADMIN_EMAIL
- ADMIN_PASSWORD

### Content Module
- AWS_BUCKET_NAME
- AWS_REGION
- CDN_URL

### Watch Module
- CACHE_TTL
- SESSION_TIMEOUT

### Monetization Module
- ZARINPAL_MERCHANT_ID
- ZARINPAL_API_KEY
- PAYPAL_CLIENT_ID

### Crypto Module
- BLOCKCHAIN_RPC
- SMART_CONTRACT_ADDRESS
- USDT_CONTRACT_ADDRESS
- BLOCKCHAIN_PRIVATE_KEY

### Mobile App
- REACT_APP_API_URL
- REACT_APP_ENV
- REACT_APP_SENTRY_DSN

---

## Troubleshooting

### Issue: "Missing required environment variable"

```bash
# Check which variables are set
env | grep -E "^(NODE_ENV|PORT|DATABASE|JWT|REDIS)"

# Verify .env file exists and is readable
ls -la .env*
cat .env

# Check syntax for invalid characters
grep -E "=\s|['\"]" .env

# Load and verify
source .env
echo $JWT_SECRET
```

### Issue: "Invalid DATABASE_URL"

```bash
# Verify connection string format
# Expected: postgresql://user:password@host:port/database

# Test connection
psql $DATABASE_URL -c "SELECT 1"

# Check credentials
psql -U postgres -h localhost -d postgres

# Verify PostgreSQL is running
pg_isready -h localhost
```

### Issue: "Redis connection refused"

```bash
# Check Redis is running
redis-cli ping

# Verify Redis URL format
# Expected: redis://[password@]host:port[/db]

# Check firewall
telnet localhost 6379

# Start Redis
redis-server
```

---

## See Also

- [Deployment Guide](DEPLOYMENT.md)
- [Security Practices](SECURITY.md)
- [Quick Start](QUICK_START.md)
- [Backend Configuration](../api/BACKEND_API.md)
- [Monitoring Guide](MONITORING.md)
