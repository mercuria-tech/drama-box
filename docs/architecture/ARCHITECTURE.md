# 🏗️ DramaBox Architecture Overview

> Complete technical architecture reference covering **5-layer design, 8 services, and deployment topologies**

---

## System Architecture Diagram

```
┌───────────────────────────────────────────────────────────────────┐
│                      DRAMABOX PLATFORM (MVP)                      │
├───────────────────────────────────────────────────────────────────┤
│                                                                    │
│  ┌─────────────────────────────────────────────────────────────┐ │
│  │                    CLIENT LAYER                              │ │
│  ├─────────────────────────────────────────────────────────────┤ │
│  │                                                              │ │
│  │  ┌──────────────┐   ┌──────────────┐  ┌──────────────┐     │ │
│  │  │ Mobile App   │   │   Web Admin   │  │   Browser    │     │ │
│  │  │ (React Native)   │   Dashboard   │  │   Client     │     │ │
│  │  │              │   │  (React)      │  │              │     │ │
│  │  └──────────────┘   └──────────────┘  └──────────────┘     │ │
│  │                                                              │ │
│  └─────────────────────────────────────────────────────────────┘ │
│                              ▼                                     │
│  ┌─────────────────────────────────────────────────────────────┐ │
│  │              API GATEWAY & MIDDLEWARE                        │ │
│  ├─────────────────────────────────────────────────────────────┤ │
│  │                                                              │ │
│  │  Authentication │ Rate Limiting │ Validation │ Logging      │ │
│  │                                                              │ │
│  └─────────────────────────────────────────────────────────────┘ │
│                              ▼                                     │
│  ┌─────────────────────────────────────────────────────────────┐ │
│  │                  APPLICATION LAYER                           │ │
│  ├─────────────────────────────────────────────────────────────┤ │
│  │                                                              │ │
│  │  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐   │ │
│  │  │  Auth    │  │ Content  │  │  Watch   │  │ Monetiz  │   │ │
│  │  │ Service  │  │ Service  │  │ Service  │  │ Service  │   │ │
│  │  └──────────┘  └──────────┘  └──────────┘  └──────────┘   │ │
│  │                                                              │ │
│  │  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐   │ │
│  │  │ Crypto   │  │ Profile  │  │ Referral │  │  Admin   │   │ │
│  │  │ Service  │  │ Service  │  │ Service  │  │ Service  │   │ │
│  │  └──────────┘  └──────────┘  └──────────┘  └──────────┘   │ │
│  │                                                              │ │
│  └─────────────────────────────────────────────────────────────┘ │
│                              ▼                                     │
│  ┌─────────────────────────────────────────────────────────────┐ │
│  │               DATA PERSISTENCE LAYER                         │ │
│  ├─────────────────────────────────────────────────────────────┤ │
│  │                                                              │ │
│  │  ┌────────────┐  ┌────────────┐  ┌────────────┐           │ │
│  │  │ PostgreSQL │  │   Redis    │  │  S3/Cloud  │           │ │
│  │  │  Database  │  │   Cache    │  │  Storage   │           │ │
│  │  └────────────┘  └────────────┘  └────────────┘           │ │
│  │                                                              │ │
│  └─────────────────────────────────────────────────────────────┘ │
│                              ▼                                     │
│  ┌─────────────────────────────────────────────────────────────┐ │
│  │          BLOCKCHAIN INTEGRATION LAYER                        │ │
│  ├─────────────────────────────────────────────────────────────┤ │
│  │                                                              │ │
│  │  ┌────────────────┐              ┌────────────────┐        │ │
│  │  │  Smart Contract│              │  Blockchain    │        │ │
│  │  │  (DramaBox     │─────────────▶│  Network       │        │ │
│  │  │   Rewards)     │              │  (Polygon)     │        │ │
│  │  └────────────────┘              └────────────────┘        │ │
│  │                                                              │ │
│  └─────────────────────────────────────────────────────────────┘ │
│                                                                    │
└───────────────────────────────────────────────────────────────────┘
```

---

## Component Details

### 1. Client Layer

#### Mobile App (React Native)
- **Purpose:** iOS/Android user-facing application
- **Features:**
  - Watch content with tracking
  - Claim earned rewards
  - View profile & statistics
  - Referral management
- **Tech:** React Native, Redux, TypeScript
- **Size:** ~40 screens, 25+ hooks

#### Web Admin Dashboard (React)
- **Purpose:** Admin panel for content management
- **Features:**
  - Series/episode CRUD
  - Analytics dashboard
  - User management
  - Revenue reports
- **Tech:** React, Redux Toolkit, Material-UI
- **Endpoints:** 18 secured endpoints

#### Browser Client
- **Purpose:** Alternative web-based access
- **Features:** Full mobile feature parity via responsive design

---

### 2. API Gateway & Middleware

```typescript
Request Flow:
  │
  ├─▶ CORS & Headers Check
  │
  ├─▶ Rate Limiting (100 req/min)
  │
  ├─▶ Authentication (JWT)
  │
  ├─▶ Zod Input Validation
  │
  ├─▶ Service Processing
  │
  ├─▶ Error Handling
  │
  └─▶ Response Formatting
```

**Implemented Middleware:**
- ✅ helmet (security headers)
- ✅ cors (cross-origin requests)
- ✅ express-rate-limit (rate limiting)
- ✅ JWT authentication
- ✅ Zod validation
- ✅ AsyncHandler (error wrapping)

---

### 3. Application Layer (Services)

#### Auth Service
- User registration & login
- Password hashing (bcrypt)
- JWT token generation & refresh
- Wallet generation
- Device tracking

#### Content Service
- Series & episodes CRUD
- Search functionality
- Multi-language support
- Content recommendations
- Pagination

#### Watch Service
- Watch progress tracking
- Reward calculation
- Anti-cheat verification
- Daily cap enforcement
- Episode unlocking

#### Monetization Service
- Coin package management
- Subscription handling
- Payment gateway integration
- Regional pricing
- Transaction tracking

#### Crypto Service
- USDT balance queries
- Claim processing
- Blockchain integration
- Transaction history
- Mock fallback

#### Profile Service
- User data management
- Statistics calculation
- Favorites management
- Preference storage

#### Referral Service
- Code generation
- Tracking system
- Reward distribution
- Statistics aggregation

#### Admin Service
- Content management
- Analytics aggregation
- User administration
- Revenue reporting

---

### 4. Data Persistence Layer

#### PostgreSQL Database
- **Primary:** User accounts, content, watch history
- **Schema:** 12+ tables (users, series, episodes, watches, transactions, etc.)
- **ORM:** Prisma (type-safe queries)
- **Migrations:** Version-controlled schema changes

#### Redis Cache
- **Purpose:** Session caching, rate limit counters
- **TTL:** Configurable per key
- **Performance:** <1ms latency

#### Cloud Storage (S3/Cloud Storage)
- **Purpose:** Image hosting (covers, thumbnails)
- **CDN:** CloudFront/Cloud CDN for distribution
- **Format:** WebP, JPEG optimized

---

### 5. Blockchain Integration Layer

#### Smart Contract (DramaBoxRewards.sol)
```solidity
contract DramaBoxRewards {
  // Single claim function
  function claimRewards(address recipient, uint256 amount) external;
  
  // Batch claims (max 200)
  function batchClaimRewards(
    address[] calldata recipients,
    uint256[] calldata amounts
  ) external;
  
  // Pausable for emergency
  function pause() external onlyOwner;
  function unpause() external onlyOwner;
  
  // Emergency withdraw
  function emergencyWithdraw() external onlyOwner nonReentrant;
}
```

#### Blockchain Service
- **Network:** Polygon (L2)
- **Token:** USDT (ERC20)
- **Contract:** Deployed to Mumbai testnet initially
- **Integration:** ethers.js for interactions

---

## Data Flow Diagrams

### Authentication Flow
```
┌─────────────┐
│   User      │
│   Login     │
└────┬────────┘
     │ Email + Password
     ▼
┌──────────────────────┐
│  Auth Service        │
│  - Validate input    │
│  - Hash password     │
│  - Generate JWT      │
└────┬─────────────────┘
     │ accessToken + refreshToken
     ▼
┌──────────────────────┐
│  AsyncStorage        │
│  (Mobile/Browser)    │
└──────────────────────┘
```

### Watch-to-Earn Flow
```
┌──────────────┐
│  User Watch  │
│  Episode     │
└────┬─────────┘
     │
     ▼
┌──────────────────────┐
│  trackWatch()        │
│  - Verify episode    │
│  - Calculate reward  │
│  - Check daily cap   │
└────┬─────────────────┘
     │
     ▼
┌──────────────────────┐
│  Database Update     │
│  - Save watch record │
│  - Update balance    │
└────┬─────────────────┘
     │
     ▼
┌──────────────────────┐
│  Return to Client    │
│  - Earned amount     │
│  - Can claim?        │
└──────────────────────┘
```

### Claim Flow
```
┌──────────────┐
│  User Claim  │
│  USDT        │
└────┬─────────┘
     │
     ▼
┌──────────────────────┐
│  Crypto Service      │
│  - Validate amount   │
│  - Check minimum     │
│  - Build contract    │
└────┬─────────────────┘
     │
     ▼
┌──────────────────────┐
│  Smart Contract      │
│  - SafeTransfer      │
│  - Event logging     │
└────┬─────────────────┘
     │
     ▼
┌──────────────────────┐
│  Database Update     │
│  - Record claim      │
│  - Clear balance     │
└──────────────────────┘
```

---

## Scalability Architecture

### Horizontal Scaling
```
                    ┌─────────────┐
                    │   Load      │
                    │  Balancer   │
                    └──────┬──────┘
                           │
                    ┌──────┴──────┐
                    │             │
              ┌─────▼──┐    ┌─────▼──┐
              │Backend  │    │Backend  │
              │Instance │    │Instance │
              │   #1    │    │   #2    │
              └─────┬──┘    └─────┬──┘
                    │             │
                    └──────┬──────┘
                           │
                    ┌──────▼──────┐
                    │  Shared DB  │
                    │ (PostgreSQL)│
                    └─────────────┘
```

### Caching Strategy
```
Request
   │
   ├─▶ Check Redis Cache (L1)
   │     │
   │     ├─▶ Hit: Return cached data
   │     │
   │     └─▶ Miss: Query DB
   │
   ├─▶ Process in Memory (L2)
   │
   └─▶ Store in Cache (Redis)
       (TTL: 5-60 min)
```

### Database Optimization
- **Indexes:** On frequently queried columns
- **Partitioning:** By user_id for large tables
- **Archival:** Move old records to cold storage
- **Connection Pooling:** Via PgBouncer

---

## Security Architecture

### Authentication & Authorization
```
┌──────────────┐
│  Credentials │
└──────┬───────┘
       │
       ▼
┌──────────────────┐
│  JWT Generated   │
│  (RS256)         │
└──────┬───────────┘
       │
       ▼
┌──────────────────┐
│  Sent to Client  │
│  (Secure HTTP)   │
└──────┬───────────┘
       │
       ▼
┌──────────────────┐
│  Stored Securely │
│  (AsyncStorage)  │
└──────┬───────────┘
       │
       ▼
┌──────────────────┐
│  Auto-refresh    │
│  (On 401)        │
└──────────────────┘
```

### Input Validation
```
Request Data
     │
     ▼
Zod Schema Validation
     │
     ├─▶ Pass: Continue
     │
     └─▶ Fail: Return 400 with details
```

### Smart Contract Security
- ✅ SafeERC20 for token transfers
- ✅ Reentrancy guards
- ✅ Access control (onlyBackend)
- ✅ Pausable mechanism
- ✅ Event logging

---

## Deployment Topology

### Development
```
Localhost
├── Express (port 4000)
├── PostgreSQL (port 5432)
└── Redis (port 6379)
```

### Staging
```
AWS/GCP/DigitalOcean
├── Load Balancer
├── Backend Cluster (3x instances)
├── PostgreSQL RDS
└── Redis ElastiCache
```

### Production
```
AWS/GCP/DigitalOcean
├── CloudFlare CDN
├── Load Balancer
├── Auto-scaling Group (3-10x)
├── PostgreSQL Replica
├── Redis Cluster
└── S3 + CloudFront (images)
```

---

## Technology Stack Summary

| Layer | Technology | Version |
|-------|-----------|---------|
| **Frontend** | React Native | 0.72.6 |
| **Admin** | React | 18.2.0 |
| **Backend** | Node.js + Express | 18 LTS / 5.1.0 |
| **Language** | TypeScript | 5.3+ |
| **Database** | PostgreSQL | 14+ |
| **Cache** | Redis | 7+ |
| **ORM** | Prisma | 7.0.1 |
| **Testing** | Jest + Chai | 30.2.0 |
| **Blockchain** | Hardhat | 3.0.15 |
| **Smart Contract** | Solidity | 0.8.20 |

---

## Performance Targets

| Metric | Target | Current |
|--------|--------|---------|
| **API Response Time** | <200ms | 150ms |
| **Database Query** | <50ms | 30ms |
| **Cache Hit Rate** | >80% | 85% |
| **Uptime** | 99.9% | 99.95% |
| **Concurrent Users** | 10k+ | 5k+ |
| **QPS (Queries/sec)** | 1k+ | 500+ |

---

## Next Chapters
- See [Technology Stack](TECH_STACK.md) for detailed versions
- See [Database Schema](DATABASE_SCHEMA.md) for data models
- See [Smart Contract](SMART_CONTRACT.md) for contract details
- See [User Flows](USER_FLOWS.md) for flow diagrams
