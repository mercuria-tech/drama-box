# 📚 DramaBox Platform Documentation

> **Welcome to the comprehensive documentation for [DramaBox](https://dramabox.com)** — a decentralized watch-to-earn streaming platform built with modern technologies.
> 
> 🚀 **Get Started** | 📖 **Browse Docs** | 🔧 **API Reference** | 🛠️ **Deploy** | 🔒 **Security**

## 📖 Documentation Structure

### 🚀 Getting Started
- **[Quick Start](guides/QUICK_START.md)** — Set up DramaBox locally in 5 minutes
- **[Architecture Overview](architecture/ARCHITECTURE.md)** — System design and components
- **[Technology Stack](architecture/TECH_STACK.md)** — Languages, frameworks, and dependencies

### 👨‍💻 For Developers
- **[Backend API Reference](api/BACKEND_API.md)** — 50+ endpoints with examples
- **[Mobile API Reference](api/MOBILE_API.md)** — 30+ methods with usage
- **[Smart Contract Docs](architecture/SMART_CONTRACT.md)** — Solidity contract reference
- **[Database Schema](architecture/DATABASE_SCHEMA.md)** — Prisma data models

### 🛠️ For DevOps & Operations
- **[Deployment Guide](guides/DEPLOYMENT.md)** — Deploy to AWS, GCP, DigitalOcean
- **[Environment Setup](guides/ENVIRONMENT.md)** — Configure all environments
- **[Monitoring & Logging](guides/MONITORING.md)** — Production observability
- **[CI/CD Pipeline](guides/CI_CD.md)** — GitHub Actions automation

### 📊 For Product & Design
- **[Product Roadmap](roadmap/ROADMAP.md)** — Features timeline (Q1-Q4 2025)
- **[User Flows](architecture/USER_FLOWS.md)** — Authentication, watch, claim flows
- **[Data Models](architecture/DATA_MODELS.md)** — Entity relationships

### 🔒 For Security & Compliance
- **[Security Audit](guides/SECURITY.md)** — Vulnerability assessment
- **[Compliance Checklist](guides/COMPLIANCE.md)** — GDPR, legal requirements
- **[Smart Contract Audit](architecture/CONTRACT_AUDIT.md)** — Security review

### 📋 Reference
- **[API Endpoints](api/ENDPOINTS.md)** — Complete endpoint listing
- **[Error Codes](guides/ERROR_CODES.md)** — Error reference
- **[Glossary](guides/GLOSSARY.md)** — Platform terminology

---

## 🏗️ System Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                    DRAMABOX PLATFORM                        │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐      │
│  │   Mobile     │  │   Web Admin   │  │  Smart       │      │
│  │   (React     │  │  (Dashboard)  │  │  Contract    │      │
│  │   Native)    │  │               │  │  (Polygon)   │      │
│  └──────────────┘  └──────────────┘  └──────────────┘      │
│         │                 │                   │              │
│         └─────────────────┼───────────────────┘              │
│                           │                                  │
│                    ┌──────▼──────┐                           │
│                    │  REST API   │                           │
│                    │  (Express)  │                           │
│                    └──────┬──────┘                           │
│                           │                                  │
│         ┌─────────────────┼─────────────────┐               │
│         │                 │                 │               │
│    ┌────▼────┐   ┌────────▼──────┐  ┌──────▼────┐          │
│    │PostgreSQL│   │   Redis       │  │  Blockchain│         │
│    │Database  │   │   Cache       │  │  Service   │         │
│    └──────────┘   └───────────────┘  └────────────┘         │
│                                                              │
└─────────────────────────────────────────────────────────────┘
```

---

## 🚀 Quick Links

### Essential Reads
- [Architecture Overview](architecture/ARCHITECTURE.md) — Start here
- [Quick Start Guide](guides/QUICK_START.md) — Get running in 5 min
- [Backend API Docs](api/BACKEND_API.md) — API reference

### Deployment
- [Local Development](guides/QUICK_START.md)
- [Production Deployment](guides/DEPLOYMENT.md)
- [Environment Variables](guides/ENVIRONMENT.md)
- [CI/CD Setup](guides/CI_CD.md)

### API Development
- [Backend Endpoints](api/BACKEND_API.md)
- [Mobile Methods](api/MOBILE_API.md)
- [Error Handling](guides/ERROR_CODES.md)
- [Authentication](guides/AUTHENTICATION.md)

### Future Roadmap
- [Product Roadmap](roadmap/ROADMAP.md) — Q1-Q4 2025
- [Planned Features](roadmap/PLANNED_FEATURES.md)
- [Scaling Timeline](roadmap/SCALING_TIMELINE.md)

---

## 📊 Key Statistics

| Metric | Value |
|--------|-------|
| **API Endpoints** | 50+ |
| **Mobile Methods** | 30+ |
| **Test Coverage** | 80%+ |
| **Type Safety** | 100% TypeScript |
| **Deployment Targets** | 4 platforms |
| **CI/CD Jobs** | 6 automated |

---

## 🎯 Getting Started

### New Developer?
1. Read [Architecture Overview](architecture/ARCHITECTURE.md)
2. Follow [Quick Start](guides/QUICK_START.md)
3. Review [Backend API Docs](api/BACKEND_API.md)
4. Start coding! 🚀

### DevOps Engineer?
1. Check [Deployment Guide](guides/DEPLOYMENT.md)
2. Review [Environment Setup](guides/ENVIRONMENT.md)
3. Set up [Monitoring](guides/MONITORING.md)
4. Configure [CI/CD](guides/CI_CD.md)

### Product Manager?
1. Review [Product Roadmap](roadmap/ROADMAP.md)
2. Understand [User Flows](architecture/USER_FLOWS.md)
3. Check [Data Models](architecture/DATA_MODELS.md)
4. View [Future Visualization](roadmap/FUTURE_ROADMAP.md)

---

## 📞 Support & Resources

- **Documentation Issues?** Check the [Glossary](guides/GLOSSARY.md)
- **Need Help?** See [Troubleshooting](guides/TROUBLESHOOTING.md)
- **Questions?** Review [FAQ](guides/FAQ.md)
- **Security Concern?** See [SECURITY.md](guides/SECURITY.md)

---

## 🔄 Documentation Updates

This documentation is kept in sync with the codebase. Last updated: **November 26, 2025**

For changes, submit a PR to the `/docs` folder.

---

**Ready to build? Start with [Quick Start Guide](guides/QUICK_START.md)** 🚀
