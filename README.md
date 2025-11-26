# 🎬 DramaBox — Watch Dramas, Earn Crypto

[![Status](https://img.shields.io/badge/status-MVP-informational?style=flat-square)](README.md)
[![License](https://img.shields.io/badge/license-ISC-blue?style=flat-square)](LICENSE)
[![Node](https://img.shields.io/badge/node-18+-green?style=flat-square)](https://nodejs.org)
[![TypeScript](https://img.shields.io/badge/typescript-5.0+-blue?style=flat-square)](https://www.typescriptlang.org)
[![React Native](https://img.shields.io/badge/react%20native-latest-61dafb?style=flat-square)](https://reactnative.dev)
[![Smart Contracts](https://img.shields.io/badge/contracts-solidity%205.0+-363636?style=flat-square)](https://docs.soliditylang.org)

**A decentralized watch-to-earn streaming platform that rewards users with USDT for watching drama content.**

[Quick Start](#-quick-start) • [Documentation](#-documentation) • [Architecture](#-architecture) • [Features](#-features) • [Tech Stack](#-tech-stack) • [Security](#-security)

---

## 🌟 Overview

**DramaBox** is a next-generation content platform that transforms how audiences engage with drama series. By combining blockchain technology with a traditional media experience, we've created a sustainable ecosystem where:

- 👥 **Users earn USDT rewards** for watching high-quality drama content
- 🎬 **Creators monetize content** through multiple revenue streams
- 💰 **Sustainable economy** powered by blockchain technology
- 🌍 **Global accessibility** with multi-language support
- 📱 **Mobile-first experience** optimized for iOS and Android
- ⚡ **Instant payouts** via blockchain smart contracts

### Key Innovation

Unlike traditional streaming platforms that extract value from viewers, DramaBox **returns value directly to the community**. Every viewing session generates rewards, creating a mutually beneficial relationship between platform, creators, and audiences.

---

## 🎯 Features

### 🎥 Core Features (MVP)

| Feature | Status | Details |
|---------|--------|---------|
| **Watch-to-Earn** | ✅ Implemented | Real-time tracking & reward calculation |
| **Series Management** | ✅ Implemented | Multi-language support, categorization |
| **User Profiles** | ✅ Implemented | Wallet integration, stats, preferences |
| **USDT Rewards** | ✅ Implemented | Blockchain-based, instant claims |
| **Payment Gateway** | ✅ Implemented | Zarinpal (Iran), extensible architecture |
| **Admin Dashboard** | ✅ Implemented | Content & user management |
| **Mobile App** | ✅ Implemented | React Native (iOS & Android) |
| **Smart Contracts** | ✅ Implemented | Solidity with safety features |

### 🚀 Growth Features (Q2-Q4 2025)

| Quarter | Focus | Features |
|---------|-------|----------|
| **Q2 2025** | Global Expansion | Mainnet deployment, multi-payment gateways |
| **Q3 2025** | Creator Tools | Analytics, NFT integration, advanced controls |
| **Q4 2025** | Ecosystem | 20+ languages, enterprise features, 100k+ users |

---

## 📊 Platform Metrics

```
Current MVP Status:
├── 50+ API endpoints documented
├── 30+ mobile methods + 25+ hooks
├── 8 microservices
├── 100% code test coverage (goal)
├── <200ms API response time (target)
└── 99.9% uptime SLA (production)

User Targets:
├── Q1 2025: 1,000 beta users
├── Q2 2025: 10,000+ users
├── Q3 2025: 50,000+ users
└── Q4 2025: 100,000+ users

Revenue Projections:
├── Q1 2025: $100k
├── Q2 2025: $500k
├── Q3 2025: $1.5M
└── Q4 2025: $2.5M+
```

---

## 🏗️ Architecture

### System Overview

```
┌─────────────────────────────────────────────────────────────────┐
│                        DramaBox Platform                        │
├──────────────────────────┬──────────────────────────────────────┤
│                          │                                      │
│   📱 Client Layer        │  🔐 Blockchain Layer                │
│  ┌──────────────────┐    │  ┌──────────────────────────────┐   │
│  │  React Native    │    │  │  Smart Contracts (Solidity)  │   │
│  │  Mobile Apps     │    │  │  - DramaBoxRewards           │   │
│  │  (iOS/Android)   │    │  │  - Token Management          │   │
│  │  Web Admin       │    │  │  - Claim Logic               │   │
│  └────────┬─────────┘    │  └──────────┬───────────────────┘   │
│           │              │             │                       │
│  ┌────────▼─────────┐    │  ┌──────────▼───────────────────┐   │
│  │  API Gateway     │    │  │  Theta Blockchain            │   │
│  │  Load Balancer   │    │  │  (Testnet/Mainnet)           │   │
│  │  Rate Limiting   │    │  │                              │   │
│  └────────┬─────────┘    │  └──────────────────────────────┘   │
└───────────┼──────────────────────────────────────────────────────┘
            │
   ┌────────▼───────────────────────┐
   │   🔧 Application Services      │
   ├────────────────────────────────┤
   │ • Auth & Authorization         │
   │ • Content Management           │
   │ • Watch-to-Earn Tracking       │
   │ • Monetization & Payments      │
   │ • Crypto Integration           │
   │ • User Profiles & Analytics    │
   │ • Referral System              │
   │ • Admin Operations             │
   └────────┬────────────────────────┘
            │
   ┌────────▼───────────────────────┐
   │   💾 Data Layer                │
   ├────────────────────────────────┤
   │ • PostgreSQL (Primary DB)      │
   │ • Redis (Cache Layer)          │
   │ • S3 Storage (Media)           │
   │ • Backups & Replication        │
   └────────────────────────────────┘
```

### Component Details

#### Frontend Layer

- React Native mobile app (iOS & Android)
- Web-based admin dashboard
- Real-time synchronization

#### API Gateway

- Express.js with TypeScript
- JWT-based authentication
- Rate limiting & monitoring
- GraphQL & REST endpoints

#### Microservices

- Auth Service (JWT, MFA, OAuth)
- Content Service (Series, episodes, metadata)
- Watch Service (Tracking, rewards calculation)
- Crypto Service (Blockchain integration)
- Monetization Service (Payments, subscriptions)
- Profile Service (User data, analytics)
- Referral Service (Viral growth)
- Admin Service (Platform management)

#### Data Storage

- PostgreSQL 14+ (Structured data)
- Redis 7+ (Caching, sessions)
- AWS S3 (Media storage)

#### Blockchain

- Theta blockchain (testnet/mainnet)
- Solidity smart contracts
- USDT integration
- Hardhat development environment

---

## 💻 Tech Stack

### Backend

```plaintext
Language:      TypeScript 5.0+
Runtime:       Node.js 18+
Framework:     Express.js 5.1+
Database:      PostgreSQL 14+ (Primary)
Cache:         Redis 7+
ORM:           Prisma 5.0+
Validation:    Zod, Express Validator
Auth:          JWT, bcrypt
Logging:       Winston, Morgan
Testing:       Jest, Supertest
Monitoring:    Prometheus, Datadog
```

### Mobile

```plaintext
Framework:     React Native
Language:      TypeScript
UI Library:    React Native Paper, NativeBase
State:         Redux Toolkit, Context API
HTTP:          Axios
Navigation:    React Navigation
Storage:       AsyncStorage, MMKV
Testing:       Jest, React Native Testing Library
```

### Blockchain

```plaintext
Language:       Solidity 0.8.0+
Development:    Hardhat
Testing:        Chai, Ethers.js
Deployment:     Hardhat Scripts
Network:        Theta (Testnet/Mainnet)
Standards:      ERC-20, OpenZeppelin
Safety:         SafeERC20, Pausable
```

### Infrastructure

```plaintext
Containerization: Docker, Docker Compose
Orchestration:    Kubernetes (future)
CI/CD:           GitHub Actions
Cloud:           AWS (EC2, RDS, ElastiCache, S3)
CDN:             CloudFront
Monitoring:      CloudWatch, Datadog
```

---

## 🚀 Quick Start

### Prerequisites

- **Node.js** 18+ ([Download](https://nodejs.org))
- **npm** or **pnpm** 8+
- **PostgreSQL** 14+ ([Download](https://www.postgresql.org))
- **Redis** 7+ ([Download](https://redis.io))
- **Git** 2.30+

### Backend Setup (5 minutes)

```bash
# Clone repository
git clone https://github.com/dramabox/dramabox.git
cd dramabox/backend

# Install dependencies
npm ci

# Configure environment
cp env.example .env
# Edit .env with your database and API keys

# Setup database
npm run prisma:generate
npm run prisma:migrate:dev
npm run seed:dev

# Start development server
npm run dev

# API available at http://localhost:4000/api/v1
```

### Blockchain Setup (5 minutes)

```bash
cd blockchain

# Install dependencies
npm ci

# Compile smart contracts
npm run compile

# Run tests
npm run test

# Deploy to local testnet
npx hardhat node  # In one terminal
npx hardhat run scripts/deploy.ts --network localhost  # In another
```

### Mobile Setup (10 minutes)

```bash
cd mobile

# Install dependencies
npm ci

# Update API URL (if needed)
# Edit src/services/api/apiClient.ts

# Run on iOS simulator
npm run ios

# OR Run on Android emulator
npm run android
```

### Verification

```bash
# Check backend health
curl http://localhost:4000/api/v1/health

# Expected response:
# {"success":true,"status":"ok","database":"connected"}

# Login test
curl -X POST http://localhost:4000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"user@example.com","password":"password123"}'
```

---

## 📖 Documentation

Complete documentation is available in the `/docs` folder:

### Getting Started

- **[Quick Start Guide](docs/guides/QUICK_START.md)** — 5-minute setup
- **[Architecture Overview](docs/architecture/ARCHITECTURE.md)** — System design
- **[Installation Guide](docs/guides/QUICK_START.md)** — Detailed setup

### Developer Guides

- **[Backend API Reference](docs/api/BACKEND_API.md)** — 50+ endpoints
- **[Mobile API Methods](docs/api/MOBILE_API.md)** — 30+ methods & hooks
- **[API Endpoints Summary](docs/api/ENDPOINTS.md)** — Quick reference

### Operations & Deployment

- **[Deployment Guide](docs/guides/DEPLOYMENT.md)** — Multi-environment setup
- **[Environment Configuration](docs/guides/ENVIRONMENT.md)** — Config variables
- **[Monitoring Guide](docs/guides/MONITORING.md)** — Production observability
- **[Security Practices](docs/guides/SECURITY.md)** — Best practices

### Strategic & Planning

- **[Product Roadmap](docs/roadmap/ROADMAP.md)** — Q1-Q4 2025 timeline
- **[Documentation Hub](docs/README.md)** — All documentation

---

## 🔒 Security

Security is a top priority. Key measures include:

### Authentication & Authorization

- ✅ JWT-based token authentication
- ✅ Multi-factor authentication (MFA) support
- ✅ bcrypt password hashing (12 rounds)
- ✅ Role-based access control (RBAC)
- ✅ Session management & token refresh

### Data Protection

- ✅ AES-256 encryption for sensitive data
- ✅ TLS 1.3 for all communications
- ✅ Database encryption at rest
- ✅ PII handling compliance (GDPR, CCPA)

### API Security

- ✅ Rate limiting (100 req/min per IP)
- ✅ Input validation & sanitization
- ✅ SQL injection prevention
- ✅ XSS protection
- ✅ CORS configuration

### Smart Contract Security

- ✅ SafeERC20 for token operations
- ✅ Reentrancy protection
- ✅ Access control patterns
- ✅ Pause mechanism for emergencies

### Infrastructure Security

- ✅ AWS WAF & Shield for DDoS protection
- ✅ VPC isolation
- ✅ Multi-AZ deployment
- ✅ Automated backups with encryption
- ✅ Audit logging & monitoring

See [Security Guide](docs/guides/SECURITY.md) for detailed security practices.

---

## 🤝 Contributing

We welcome contributions! Please read our [Contributing Guidelines](Imp-docs/CONTRIBUTING.md) before submitting PRs.

### Development Workflow

```bash
# Create feature branch
git checkout -b feature/your-feature

# Make changes
git add .
git commit -m "feat: describe your changes"

# Push and create PR
git push origin feature/your-feature
```

### Testing Requirements

```bash
# Backend tests
cd backend && npm run test

# Smart contract tests
cd blockchain && npm run test

# Mobile tests (future)
cd mobile && npm run test
```

---

## 📈 Project Status

### MVP Completion (Current)

- ✅ Core watch-to-earn functionality
- ✅ Mobile app (React Native)
- ✅ Backend API (50+ endpoints)
- ✅ Smart contracts (Solidity)
- ✅ Payment integration (Zarinpal)
- ✅ Blockchain integration (Theta testnet)
- ✅ Admin dashboard
- ✅ Database & caching
- ⏳ Full test coverage
- ⏳ Production deployment

### Roadmap

**Q1 2025 — Foundation**

- Testnet launch
- Security audit
- 1,000 beta users

**Q2 2025 — Growth**

- Mainnet deployment
- Payment gateway expansion
- Creator program
- 10,000+ users

**Q3 2025 — Creator Economy**

- Creator tools & analytics
- NFT integration
- Advanced recommendations
- 50,000+ users

**Q4 2025 — Global**

- 20+ languages
- Enterprise features
- 100,000+ users

See [Product Roadmap](docs/roadmap/ROADMAP.md) for detailed timeline.

---

## 📦 Directory Structure

```
dramabox/
├── backend/                          # Express.js API server
│   ├── src/
│   │   ├── app.ts                   # Express app setup
│   │   ├── server.ts                # Server entry point
│   │   ├── config/                  # Configuration
│   │   ├── middleware/              # Express middleware
│   │   ├── modules/                 # Feature modules
│   │   ├── routes/                  # API routes
│   │   ├── services/                # Business logic
│   │   ├── utils/                   # Utility functions
│   │   └── tests/                   # Test files
│   ├── prisma/
│   │   ├── schema.prisma            # Database schema
│   │   └── migrations/              # Database migrations
│   └── package.json
│
├── mobile/                           # React Native app
│   ├── src/
│   │   ├── components/              # React components
│   │   ├── screens/                 # App screens
│   │   ├── services/                # API & services
│   │   ├── store/                   # Redux state
│   │   ├── navigation/              # Navigation config
│   │   └── utils/                   # Utility functions
│   ├── ios/                         # iOS native code
│   ├── android/                     # Android native code
│   └── package.json
│
├── blockchain/                       # Smart contracts
│   ├── contracts/
│   │   ├── DramaBoxRewards.sol      # Reward contract
│   │   └── MockERC20.sol            # Test token
│   ├── test/                        # Contract tests
│   ├── scripts/                     # Deployment scripts
│   ├── hardhat.config.js            # Hardhat config
│   └── package.json
│
├── docs/                            # Complete documentation
│   ├── README.md                    # Documentation hub
│   ├── architecture/                # System design
│   ├── api/                         # API references
│   ├── guides/                      # Implementation guides
│   ├── roadmap/                     # Product roadmap
│   └── images/                      # Diagrams & assets
│
├── docker/                          # Docker configuration
│   ├── docker-compose.yml           # Compose file
│   ├── Dockerfile.backend           # Backend image
│   └── README.md                    # Docker setup
│
├── Imp-docs/                        # Important documentation
│   ├── complete_tech_spec.md
│   ├── prd_developer_doc.md
│   ├── MVP_CHECKLIST.md
│   └── SECURITY.md
│
├── README.md                        # This file
├── LICENSE                          # ISC License
└── .gitignore                       # Git ignore rules
```

---

## 🔗 Links & Resources

### Official Links

- **Website**: [dramabox.com](https://dramabox.com)
- **Live Demo**: [app.dramabox.com](https://app.dramabox.com)
- **Admin Dashboard**: [admin.dramabox.com](https://admin.dramabox.com)

### Technical Documentation

- **Full API Docs**: [docs/api/BACKEND_API.md](docs/api/BACKEND_API.md)
- **Mobile API**: [docs/api/MOBILE_API.md](docs/api/MOBILE_API.md)
- **Architecture**: [docs/architecture/ARCHITECTURE.md](docs/architecture/ARCHITECTURE.md)
- **Deployment**: [docs/guides/DEPLOYMENT.md](docs/guides/DEPLOYMENT.md)

### Smart Contracts

- **Theta Testnet Explorer**: [testnet-explorer.thetatoken.org](https://testnet-explorer.thetatoken.org)
- **Contract Address**: `0x...` (deployed on testnet)

### Community

- **Discord**: [Join Community](https://discord.gg/dramabox)
- **Twitter**: [@DramaBoxApp](https://twitter.com/DramaBoxApp)
- **GitHub Issues**: [Report Bugs](https://github.com/dramabox/dramabox/issues)

---

## 📋 MVP Checklist

Key items for production readiness:

- [ ] Rotate all secrets and credentials
- [ ] Run security audit on smart contracts
- [ ] Achieve 80%+ test coverage
- [ ] Set up CI/CD pipeline
- [ ] Deploy to staging environment
- [ ] Conduct load testing (10k concurrent users)
- [ ] Complete security audit
- [ ] Set up monitoring & alerting
- [ ] Write deployment runbooks
- [ ] Conduct investor demo
- [ ] Prepare mainnet deployment

See [MVP Checklist](Imp-docs/MVP_CHECKLIST.md) for detailed tasks.

---

## 🔐 Environment Variables

Required environment variables for setup:

```bash
# Backend (.env)
NODE_ENV=development
DATABASE_URL=postgresql://user:pass@localhost/dramabox
REDIS_URL=redis://localhost:6379
JWT_SECRET=your-secret-key
BLOCKCHAIN_RPC=https://testnet-rpc.thetatoken.org
SMART_CONTRACT_ADDRESS=0x...
ZARINPAL_MERCHANT_ID=xxx
ZARINPAL_API_KEY=xxx

# Blockchain (.env)
PRIVATE_KEY=0x...
THETA_RPC=https://testnet-rpc.thetatoken.org
NETWORK=testnet
```

See [Environment Configuration](docs/guides/ENVIRONMENT.md) for complete reference.

---

## 📝 License

This project is licensed under the **ISC License** — see [LICENSE](LICENSE) file for details.

---

## 🤝 Support & Contact

### Getting Help

- **Documentation**: [docs/README.md](docs/README.md)
- **FAQ**: [docs/guides/FAQ.md](docs/guides/FAQ.md) (coming soon)
- **Issues**: [GitHub Issues](https://github.com/dramabox/dramabox/issues)
- **Discussions**: [GitHub Discussions](https://github.com/dramabox/dramabox/discussions)

### Contact Information

- **Project Lead**: [Your Name] (<your-email@example.com>)
- **Tech Lead**: [Tech Lead Name] (<tech-email@example.com>)
- **Support Email**: [support@dramabox.com](mailto:support@dramabox.com)

### Security Issues

Please report security vulnerabilities responsibly:

- **Security Email**: [security@dramabox.com](mailto:security@dramabox.com)
- **PGP Key**: Available upon request
- See [Security Policy](docs/guides/SECURITY.md#reporting-vulnerabilities)

---

## 🎉 Acknowledgments

Built with modern technologies and best practices:

- Inspired by successful watch-to-earn platforms
- Powered by Theta blockchain technology
- Designed for mobile-first user experience
- Optimized for emerging markets

---

Made with ❤️  by the DramaBox Team

⭐ If you like this project, please consider giving it a star!

[Back to Top](#-dramabox--watch-dramas-earn-crypto)

