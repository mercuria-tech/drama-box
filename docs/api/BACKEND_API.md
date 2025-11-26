# 📡 Backend API Reference

> Complete documentation for all **50+ backend API endpoints** with request/response examples

---

## Base URL

```
Development:  http://localhost:4000/api/v1
Production:   https://api.dramabox.com/api/v1
```

---

## Authentication

All endpoints (except `/auth/register`, `/auth/login`) require authentication via JWT token.

### Request Header
```bash
Authorization: Bearer <access_token>
```

### Token Format
```
Header: {
  "alg": "HS256",
  "typ": "JWT"
}

Payload: {
  "sub": "user-id",
  "email": "user@example.com",
  "role": "user",
  "iat": 1234567890,
  "exp": 1234571490
}
```

---

## Response Format

### Success Response
```json
{
  "success": true,
  "data": { /* payload */ }
}
```

### Error Response
```json
{
  "success": false,
  "error": "error_code",
  "message": "Human-readable message",
  "details": { /* additional info */ }
}
```

---

## Error Codes

| Code | Status | Description |
|------|--------|-------------|
| 200 | OK | Request successful |
| 201 | Created | Resource created |
| 400 | Bad Request | Invalid input |
| 401 | Unauthorized | Missing/invalid token |
| 403 | Forbidden | Insufficient permissions |
| 404 | Not Found | Resource not found |
| 429 | Too Many Requests | Rate limit exceeded |
| 500 | Server Error | Internal server error |

---

## Rate Limiting

All endpoints are rate-limited to **100 requests per minute** per IP address.

Response headers include:
```
X-RateLimit-Limit: 100
X-RateLimit-Remaining: 95
X-RateLimit-Reset: 1234567890
```

---

## Endpoints by Module

### Authentication (4 endpoints)

#### Register User
```
POST /auth/register
Content-Type: application/json

Request:
{
  "email": "user@example.com",
  "password": "securePassword123",
  "country": "IR",
  "language": "fa",
  "deviceId": "device-unique-id"
}

Response: 201 Created
{
  "success": true,
  "data": {
    "user": {
      "id": "user-123",
      "email": "user@example.com",
      "country": "IR",
      "language": "fa",
      "wallet": "0x1234...",
      "createdAt": "2025-11-26T10:00:00Z"
    },
    "tokens": {
      "accessToken": "eyJhbGc...",
      "refreshToken": "eyJhbGc...",
      "expiresIn": 3600
    }
  }
}
```

#### Login User
```
POST /auth/login
Content-Type: application/json

Request:
{
  "email": "user@example.com",
  "password": "securePassword123",
  "deviceId": "device-unique-id"
}

Response: 200 OK
{
  "success": true,
  "data": {
    "user": {
      "id": "user-123",
      "email": "user@example.com",
      "country": "IR",
      "language": "fa"
    },
    "tokens": {
      "accessToken": "eyJhbGc...",
      "refreshToken": "eyJhbGc...",
      "expiresIn": 3600
    }
  }
}
```

#### Refresh Token
```
POST /auth/refresh-token
Content-Type: application/json

Request:
{
  "refreshToken": "eyJhbGc...",
  "deviceId": "device-unique-id"
}

Response: 200 OK
{
  "success": true,
  "data": {
    "tokens": {
      "accessToken": "eyJhbGc...",
      "refreshToken": "eyJhbGc...",
      "expiresIn": 3600
    }
  }
}
```

#### Logout
```
POST /auth/logout
Authorization: Bearer <token>
Content-Type: application/json

Request:
{
  "deviceId": "device-unique-id"
}

Response: 200 OK
{
  "success": true,
  "data": {}
}
```

---

### Content (5 endpoints)

#### Get Series List
```
GET /content/series?page=1&pageSize=10&language=en&genre=drama&sortBy=trending
Authorization: Bearer <token>

Response: 200 OK
{
  "success": true,
  "data": {
    "items": [
      {
        "id": "series-123",
        "title": "My Favorite Drama",
        "description": "An amazing drama...",
        "genre": "drama",
        "coverImageUrl": "https://...",
        "language": "en",
        "episodeCount": 16,
        "createdAt": "2025-11-01T00:00:00Z"
      }
    ],
    "total": 45,
    "page": 1,
    "pageSize": 10,
    "hasMore": true
  }
}
```

#### Get Series Detail
```
GET /content/series/:seriesId
Authorization: Bearer <token>

Response: 200 OK
{
  "success": true,
  "data": {
    "id": "series-123",
    "title": "My Favorite Drama",
    "episodes": [
      {
        "id": "ep-1",
        "number": 1,
        "title": "Episode 1",
        "videoUrl": "https://...",
        "duration": 3600
      }
    ]
  }
}
```

#### Get Episodes
```
GET /content/series/:seriesId/episodes?page=1&pageSize=10
Authorization: Bearer <token>

Response: 200 OK
{
  "success": true,
  "data": {
    "items": [ /* episodes */ ],
    "total": 16,
    "page": 1,
    "pageSize": 10,
    "hasMore": false
  }
}
```

#### Get Episode Detail
```
GET /content/episodes/:episodeId
Authorization: Bearer <token>

Response: 200 OK
{
  "success": true,
  "data": {
    "id": "ep-1",
    "seriesId": "series-123",
    "number": 1,
    "title": "Episode 1",
    "videoUrl": "https://...",
    "duration": 3600
  }
}
```

#### Search Content
```
GET /content/search?query=drama&page=1&pageSize=10
Authorization: Bearer <token>

Response: 200 OK
{
  "success": true,
  "data": {
    "items": [
      {
        "id": "series-123",
        "title": "Drama Title",
        "type": "series",
        "coverImageUrl": "https://..."
      }
    ],
    "total": 23,
    "page": 1,
    "pageSize": 10,
    "hasMore": true
  }
}
```

---

### Watch (4 endpoints)

#### Track Watch
```
POST /watch/track
Authorization: Bearer <token>
Content-Type: application/json

Request:
{
  "episodeId": "ep-1",
  "seconds": 300,
  "watchedAt": "2025-11-26T10:00:00Z"
}

Response: 200 OK
{
  "success": true,
  "data": {
    "earned": 0.5,
    "totalEarned": 2.5,
    "canClaim": false,
    "nextClaimAmount": 5.0
  }
}
```

#### Unlock Episode
```
POST /watch/unlock
Authorization: Bearer <token>
Content-Type: application/json

Request:
{
  "episodeId": "ep-1"
}

Response: 200 OK
{
  "success": true,
  "data": {
    "episodeId": "ep-1",
    "unlocked": true,
    "unlockedAt": "2025-11-26T10:00:00Z"
  }
}
```

#### Get Watch History
```
GET /watch/history?page=1&status=COMPLETED
Authorization: Bearer <token>

Response: 200 OK
{
  "success": true,
  "data": {
    "items": [
      {
        "id": "watch-123",
        "episodeId": "ep-1",
        "title": "Episode 1",
        "earnedUSDT": 2.5,
        "status": "COMPLETED",
        "watchedAt": "2025-11-25T10:00:00Z"
      }
    ],
    "total": 45,
    "page": 1,
    "pageSize": 10,
    "hasMore": true
  }
}
```

#### Get Recommendations
```
GET /watch/recommendations?limit=10
Authorization: Bearer <token>

Response: 200 OK
{
  "success": true,
  "data": [
    {
      "id": "ep-5",
      "title": "Recommended Episode",
      "seriesId": "series-456",
      "duration": 3600
    }
  ]
}
```

---

### Crypto (3 endpoints)

#### Get Balance
```
GET /crypto/balance
Authorization: Bearer <token>

Response: 200 OK
{
  "success": true,
  "data": {
    "balance": "5000000000000000000",
    "balanceUSD": 5.0,
    "pendingClaims": "1000000000000000000",
    "lastUpdated": "2025-11-26T10:00:00Z"
  }
}
```

#### Claim Crypto
```
POST /crypto/claim
Authorization: Bearer <token>
Content-Type: application/json

Request:
{
  "amount": "5000000000000000000"
}

Response: 200 OK
{
  "success": true,
  "data": {
    "transactionHash": "0x123...",
    "amount": "5000000000000000000",
    "amountUSD": 5.0,
    "claimedAt": "2025-11-26T10:00:00Z",
    "blockNumber": 12345678
  }
}
```

#### Get Crypto History
```
GET /crypto/history?page=1&type=CLAIM&status=COMPLETED
Authorization: Bearer <token>

Response: 200 OK
{
  "success": true,
  "data": {
    "items": [
      {
        "id": "tx-123",
        "transactionHash": "0x123...",
        "amount": "5000000000000000000",
        "type": "CLAIM",
        "status": "COMPLETED",
        "createdAt": "2025-11-25T10:00:00Z"
      }
    ],
    "total": 10,
    "page": 1,
    "pageSize": 10,
    "hasMore": false
  }
}
```

---

### Monetization (6 endpoints)

#### Get Coin Packages
```
GET /monetization/coins/packages
Authorization: Bearer <token>

Response: 200 OK
{
  "success": true,
  "data": [
    {
      "id": "pkg-1",
      "name": "Starter Pack",
      "amount": 100,
      "priceUSD": 9.99,
      "bonus": 10,
      "isActive": true
    }
  ]
}
```

#### Purchase Coins
```
POST /monetization/coins/purchase
Authorization: Bearer <token>
Content-Type: application/json

Request:
{
  "packageId": "pkg-1",
  "paymentMethod": "zarinpal"
}

Response: 200 OK
{
  "success": true,
  "data": {
    "orderId": "order-123",
    "status": "PENDING",
    "paymentUrl": "https://zarinpal.com/...",
    "coinsAdded": 100,
    "totalCoins": 250
  }
}
```

#### Get Subscription Plans
```
GET /monetization/subscriptions/plans
Authorization: Bearer <token>

Response: 200 OK
{
  "success": true,
  "data": [
    {
      "id": "plan-1",
      "name": "Premium",
      "priceUSD": 9.99,
      "billingCycle": "MONTHLY",
      "benefits": ["Ad-free", "Early access", "Extra rewards"]
    }
  ]
}
```

#### Subscribe to Plan
```
POST /monetization/subscriptions/subscribe
Authorization: Bearer <token>
Content-Type: application/json

Request:
{
  "planId": "plan-1"
}

Response: 200 OK
{
  "success": true,
  "data": {
    "id": "sub-123",
    "planName": "Premium",
    "status": "ACTIVE",
    "startDate": "2025-11-26T10:00:00Z",
    "endDate": "2025-12-26T10:00:00Z"
  }
}
```

#### Get Subscription Status
```
GET /monetization/subscriptions/status
Authorization: Bearer <token>

Response: 200 OK
{
  "success": true,
  "data": {
    "id": "sub-123",
    "planName": "Premium",
    "status": "ACTIVE",
    "endDate": "2025-12-26T10:00:00Z",
    "autoRenew": true
  }
}
```

#### Cancel Subscription
```
POST /monetization/subscriptions/cancel
Authorization: Bearer <token>

Response: 200 OK
{
  "success": true,
  "data": {
    "success": true
  }
}
```

---

### Profile (3 endpoints)

#### Get Profile
```
GET /profile/me
Authorization: Bearer <token>

Response: 200 OK
{
  "success": true,
  "data": {
    "id": "user-123",
    "email": "user@example.com",
    "wallet": "0x1234...",
    "coins": 250,
    "totalEarned": 25.5,
    "createdAt": "2025-11-01T00:00:00Z"
  }
}
```

#### Update Profile
```
PUT /profile/me
Authorization: Bearer <token>
Content-Type: application/json

Request:
{
  "bio": "I love dramas!",
  "language": "fa"
}

Response: 200 OK
{
  "success": true,
  "data": {
    "user": { /* updated user */ }
  }
}
```

#### Get User Stats
```
GET /profile/stats
Authorization: Bearer <token>

Response: 200 OK
{
  "success": true,
  "data": {
    "totalWatchTime": 360000,
    "episodesWatched": 45,
    "totalEarned": 25.5,
    "rank": 1523,
    "nextMilestone": "100 episodes"
  }
}
```

---

### Referral (4 endpoints)

#### Get Referral Code
```
GET /referral/code
Authorization: Bearer <token>

Response: 200 OK
{
  "success": true,
  "data": {
    "code": "REFER123ABC",
    "createdAt": "2025-11-01T00:00:00Z",
    "referralCount": 5,
    "earnings": 10.5
  }
}
```

#### Get Referral Stats
```
GET /referral/stats
Authorization: Bearer <token>

Response: 200 OK
{
  "success": true,
  "data": {
    "code": "REFER123ABC",
    "referralCount": 5,
    "totalEarnings": 10.5,
    "referrals": [
      {
        "email": "friend@example.com",
        "earnings": 2.1
      }
    ]
  }
}
```

#### Share Referral
```
POST /referral/share
Authorization: Bearer <token>
Content-Type: application/json

Request:
{
  "platform": "telegram",
  "referralCode": "REFER123ABC"
}

Response: 200 OK
{
  "success": true,
  "data": {
    "success": true
  }
}
```

#### Join with Referral
```
POST /referral/join
Content-Type: application/json

Request:
{
  "email": "newuser@example.com",
  "password": "password123",
  "country": "IR",
  "language": "fa",
  "referralCode": "REFER123ABC"
}

Response: 201 Created
{
  "success": true,
  "data": { /* user + tokens */ }
}
```

---

### Admin (18 endpoints)

#### Admin Login
```
POST /admin/login
Content-Type: application/json

Request:
{
  "email": "admin@dramabox.com",
  "password": "securePassword123"
}

Response: 200 OK
{
  "success": true,
  "data": {
    "token": "eyJhbGc...",
    "admin": {
      "id": "admin-123",
      "email": "admin@dramabox.com"
    }
  }
}
```

#### Create Series
```
POST /admin/series
Authorization: Bearer <admin_token>
Content-Type: application/json

Request:
{
  "title": "New Series",
  "description": "Description...",
  "genre": "drama",
  "coverImageUrl": "https://...",
  "language": "en",
  "status": "ACTIVE"
}

Response: 201 Created
{
  "success": true,
  "data": {
    "id": "series-123",
    "title": "New Series",
    ...
  }
}
```

*... (13 more admin endpoints for series, episodes, users, analytics) ...*

See full admin endpoints in [Admin API Docs](ADMIN_API.md)

---

## Pagination

List endpoints support pagination with query parameters:

```
GET /api/v1/content/series?page=2&pageSize=20

Response:
{
  "data": {
    "items": [...],
    "total": 1000,
    "page": 2,
    "pageSize": 20,
    "hasMore": true
  }
}
```

---

## Sorting & Filtering

Content endpoints support sorting and filtering:

```
GET /api/v1/content/series?sortBy=trending&genre=drama&language=en
```

---

## Complete Endpoint List

```
Authentication (4)
  POST   /auth/register
  POST   /auth/login
  POST   /auth/refresh-token
  POST   /auth/logout

Content (5)
  GET    /content/series
  GET    /content/series/:id
  GET    /content/series/:id/episodes
  GET    /content/episodes/:id
  GET    /content/search

Watch (4)
  POST   /watch/track
  POST   /watch/unlock
  GET    /watch/history
  GET    /watch/recommendations

Crypto (3)
  GET    /crypto/balance
  POST   /crypto/claim
  GET    /crypto/history

Monetization (6)
  GET    /monetization/coins/packages
  POST   /monetization/coins/purchase
  GET    /monetization/subscriptions/plans
  POST   /monetization/subscriptions/subscribe
  GET    /monetization/subscriptions/status
  POST   /monetization/subscriptions/cancel

Profile (3)
  GET    /profile/me
  PUT    /profile/me
  GET    /profile/stats

Referral (4)
  GET    /referral/code
  GET    /referral/stats
  POST   /referral/share
  POST   /referral/join

Admin (18)
  POST   /admin/login
  POST   /admin/series
  GET    /admin/series
  GET    /admin/series/:id
  PUT    /admin/series/:id
  DELETE /admin/series/:id
  POST   /admin/episodes
  GET    /admin/series/:seriesId/episodes
  GET    /admin/episodes/:id
  PUT    /admin/episodes/:id
  DELETE /admin/episodes/:id
  GET    /admin/analytics/overview
  GET    /admin/analytics/watch
  GET    /admin/analytics/revenue
  GET    /admin/users
  GET    /admin/users/:id
  PUT    /admin/users/:id/status
  GET    /admin/users/:id/watch-history
```

**Total: 50+ Endpoints**

---

## See Also

- [Mobile API Methods](MOBILE_API.md)
- [Error Handling Guide](../guides/ERROR_CODES.md)
- [Authentication Guide](../guides/AUTHENTICATION.md)
- [Rate Limiting](../guides/RATE_LIMITING.md)
