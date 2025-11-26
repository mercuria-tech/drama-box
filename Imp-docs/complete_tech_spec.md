# COMPLETE TECHNICAL SPECIFICATION
## DramaBox Blockchain Platform

**Version:** 1.0  
**Date:** November 2025  
**For:** Development Team  
**Timeline:** 12 weeks to MVP

---

# 1. SYSTEM ARCHITECTURE

## 1.1 High-Level Architecture

```
┌─────────────────────────────────────┐
│         CLIENT LAYER                │
├─────────────────────────────────────┤
│  Mobile Apps (iOS/Android)          │
│  Web Admin Dashboard                │
└──────────┬──────────────────────────┘
           │
           ▼
┌─────────────────────────────────────┐
│       API GATEWAY (NGINX)           │
│       Load Balancer                 │
└──────────┬──────────────────────────┘
           │
           ▼
┌─────────────────────────────────────┐
│      BACKEND SERVICES               │
├─────────────────────────────────────┤
│  • Auth Service                     │
│  • Content Service                  │
│  • Payment Service                  │
│  • Reward Service                   │
│  • User Service                     │
└──────────┬─────────────┬────────────┘
           │             │
           ▼             ▼
┌──────────────┐  ┌──────────────┐
│ PostgreSQL   │  │ Redis Cache  │
│ (Primary DB) │  │ (Sessions)   │
└──────────────┘  └──────────────┘
           │
           ▼
┌─────────────────────────────────────┐
│      EXTERNAL SERVICES              │
├─────────────────────────────────────┤
│  • Theta Video API (Video CDN)      │
│  • Polygon Network (Blockchain)     │
│  • Payment Gateways (Zarinpal, etc) │
└─────────────────────────────────────┘
```

## 1.2 Service Components

**Auth Service:**
- User registration/login
- JWT token generation
- Wallet creation
- Password reset

**Content Service:**
- Series/episode management
- Multi-language translations
- Search functionality
- Content recommendations

**Payment Service:**
- Coin purchases
- Subscription management
- Payment gateway integration
- Transaction logging

**Reward Service:**
- Watch time tracking
- Crypto reward calculation
- Claim processing
- Blockchain transactions

**User Service:**
- Profile management
- Watch history
- Favorites
- Analytics

---

# 2. TECHNOLOGY STACK

... (file saved, abbreviated here) ...
