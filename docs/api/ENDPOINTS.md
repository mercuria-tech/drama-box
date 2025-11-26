# 📋 API Endpoints Summary

> Quick reference for all API endpoints grouped by module with cURL examples

---

## Endpoint Statistics

| Category | Count | Status |
|----------|-------|--------|
| Authentication | 4 | ✅ Implemented |
| Content | 5 | ✅ Implemented |
| Watch | 4 | ✅ Implemented |
| Crypto | 3 | ✅ Implemented |
| Monetization | 6 | ✅ Implemented |
| Profile | 3 | ✅ Implemented |
| Referral | 4 | ✅ Implemented |
| Admin | 18 | ✅ Implemented |
| **Total** | **50+** | **✅ Complete** |

---

## Authentication Endpoints

```
POST   /auth/register              Register new user
POST   /auth/login                 Login user
POST   /auth/refresh-token         Refresh access token
POST   /auth/logout                Logout user
```

**Key Methods**:
- `auth.register(email, password, country, language, deviceId)`
- `auth.login(email, password, deviceId)`
- `auth.refreshToken(refreshToken, deviceId)`
- `auth.logout(deviceId)`

---

## Content Endpoints

```
GET    /content/series             List series (paginated, sortable, filterable)
GET    /content/series/:id         Get series details with episodes
GET    /content/series/:id/episodes Get episodes for series
GET    /content/episodes/:id       Get episode details
GET    /content/search             Search content by query
```

**Key Methods**:
- `content.getSeries(options)`
- `content.getSeriesDetail(seriesId)`
- `content.getEpisodes(seriesId, page, pageSize)`
- `content.getEpisodeDetail(episodeId)`
- `content.search(query, page, pageSize)`

**Query Parameters**:
- `page` - Page number (1-based)
- `pageSize` - Items per page (10-100)
- `sortBy` - trending, new, popular, rating
- `genre` - Filter by genre
- `language` - Filter by language code

---

## Watch Endpoints

```
POST   /watch/track                Record watch event for rewards
POST   /watch/unlock               Unlock premium episode with coins
GET    /watch/history              Get user's watch history
GET    /watch/recommendations      Get personalized recommendations
```

**Key Methods**:
- `watch.trackWatch(episodeId, seconds)`
- `watch.unlockEpisode(episodeId)`
- `watch.getHistory(options)`
- `watch.getRecommendations(limit)`

**Response Example** (trackWatch):
```json
{
  "earned": 0.5,
  "totalEarned": 2.5,
  "canClaim": false,
  "nextClaimAmount": 5.0
}
```

---

## Crypto Endpoints

```
GET    /crypto/balance             Get USDT balance
POST   /crypto/claim               Claim pending rewards
GET    /crypto/history             Get transaction history
```

**Key Methods**:
- `crypto.getBalance()`
- `crypto.claimRewards(amount)`
- `crypto.getTransactionHistory(options)`

**Response Example** (balance):
```json
{
  "balance": "5000000000000000000",
  "balanceUSD": 5.0,
  "pendingClaims": "1000000000000000000",
  "lastUpdated": "2025-11-26T10:00:00Z"
}
```

---

## Monetization Endpoints

```
GET    /monetization/coins/packages      Get coin packages
POST   /monetization/coins/purchase      Purchase coins
GET    /monetization/subscriptions/plans Get subscription plans
POST   /monetization/subscriptions/subscribe Subscribe to plan
GET    /monetization/subscriptions/status Get subscription status
POST   /monetization/subscriptions/cancel Cancel subscription
```

**Key Methods**:
- `monetization.getCoinPackages()`
- `monetization.purchaseCoins(packageId, paymentMethod)`
- `monetization.getSubscriptionPlans()`
- `monetization.subscribe(planId)`
- `monetization.getSubscriptionStatus()`
- `monetization.cancelSubscription()`

**Payment Methods**:
- zarinpal (Iran primary)
- paypal (future)
- stripe (future)
- apple_pay (iOS)
- google_pay (Android)

---

## Profile Endpoints

```
GET    /profile/me                Get user profile
PUT    /profile/me                Update user profile
GET    /profile/stats             Get user statistics
```

**Key Methods**:
- `profile.getProfile()`
- `profile.updateProfile(data)`
- `profile.getStats()`

**Profile Fields**:
- email
- wallet address
- coins balance
- total earned USDT
- language preference
- country
- bio

---

## Referral Endpoints

```
GET    /referral/code             Get user's referral code
GET    /referral/stats            Get referral statistics
POST   /referral/share            Share referral code
POST   /referral/join             Join with referral code
```

**Key Methods**:
- `referral.getCode()`
- `referral.getStats()`
- `referral.share(platform, code)`

**Referral Share Platforms**:
- telegram
- whatsapp
- twitter
- instagram
- email
- facebook

---

## Admin Endpoints

### Authentication
```
POST   /admin/login                Admin login
```

### Series Management
```
POST   /admin/series               Create series
GET    /admin/series               List all series
GET    /admin/series/:id           Get series details
PUT    /admin/series/:id           Update series
DELETE /admin/series/:id           Delete series
```

### Episode Management
```
POST   /admin/episodes             Create episode
GET    /admin/series/:id/episodes  List series episodes
GET    /admin/episodes/:id         Get episode details
PUT    /admin/episodes/:id         Update episode
DELETE /admin/episodes/:id         Delete episode
```

### Analytics
```
GET    /admin/analytics/overview   Dashboard overview metrics
GET    /admin/analytics/watch      Watch-time analytics
GET    /admin/analytics/revenue    Revenue analytics
```

### User Management
```
GET    /admin/users                List all users (paginated)
GET    /admin/users/:id            Get user details
PUT    /admin/users/:id/status     Update user status (ACTIVE/SUSPENDED/BANNED)
GET    /admin/users/:id/watch-history Get user's watch history
```

---

## Response Codes

### Success Codes

| Code | Meaning | When |
|------|---------|------|
| 200 | OK | Successful GET/PUT/DELETE |
| 201 | Created | Successful POST (resource created) |
| 204 | No Content | DELETE (no body response) |

### Client Error Codes

| Code | Error | Solution |
|------|-------|----------|
| 400 | Bad Request | Check request format and parameters |
| 401 | Unauthorized | Add/refresh authentication token |
| 403 | Forbidden | User lacks permission for action |
| 404 | Not Found | Resource doesn't exist |
| 409 | Conflict | Email already exists, etc |
| 422 | Unprocessable Entity | Validation failed |
| 429 | Too Many Requests | Wait before retrying (rate limited) |

### Server Error Codes

| Code | Error | Action |
|------|-------|--------|
| 500 | Internal Server Error | Contact support |
| 502 | Bad Gateway | Service temporarily unavailable |
| 503 | Service Unavailable | Maintenance or degraded service |
| 504 | Gateway Timeout | Request took too long |

---

## Authentication

### Header Format

```
Authorization: Bearer <access_token>
Content-Type: application/json
```

### Token Expiry

- **Access Token**: 1 hour
- **Refresh Token**: 7 days
- **Session**: 30 days with activity

### Token Refresh

```bash
POST /auth/refresh-token
Content-Type: application/json

{
  "refreshToken": "eyJhbGc...",
  "deviceId": "device-id"
}
```

---

## Pagination

All list endpoints support pagination:

```bash
GET /api/v1/content/series?page=2&pageSize=20

Response fields:
- items[] : Array of results
- total : Total count
- page : Current page number
- pageSize : Items per page
- hasMore : Boolean, more pages available
```

**Limits**:
- Min pageSize: 1
- Max pageSize: 100
- Default pageSize: 10

---

## Filtering & Sorting

### Content Filtering

```bash
GET /api/v1/content/series?genre=drama&language=fa&sortBy=trending

Filters:
  genre: drama|action|romance|comedy|thriller|documentary
  language: en|fa|ar|de|fr|es|zh|ja|ko
  status: ACTIVE|ARCHIVED|COMING_SOON
  
Sorting:
  trending : Most popular/watched
  new : Recently added
  popular : All-time most popular
  rating : Highest rated
  a-z : Alphabetical
```

### Watch History Filtering

```bash
GET /api/v1/watch/history?status=COMPLETED&from=2025-11-01&to=2025-11-30

Filters:
  status: WATCHING|COMPLETED|ABANDONED
  from: Start date (ISO 8601)
  to: End date (ISO 8601)
```

### Admin User Filtering

```bash
GET /admin/users?status=ACTIVE&country=IR&language=fa&role=user

Filters:
  status: ACTIVE|SUSPENDED|BANNED
  country: ISO country code
  language: ISO language code
  role: user|creator|admin
```

---

## Rate Limiting

**Global Limit**: 100 requests per minute per IP

**Endpoint-Specific Limits**:

| Endpoint | Limit |
|----------|-------|
| /auth/login | 5 per 15 min |
| /auth/register | 3 per hour |
| /content/search | 30 per min |
| /watch/track | 500 per min |
| /crypto/claim | 10 per hour |

**Rate Limit Headers**:
```
X-RateLimit-Limit: 100
X-RateLimit-Remaining: 95
X-RateLimit-Reset: 1234567890
```

---

## Error Response Format

```json
{
  "success": false,
  "error": "VALIDATION_ERROR",
  "message": "Invalid email format",
  "details": {
    "field": "email",
    "reason": "Must be valid email"
  }
}
```

**Common Error Codes**:

```
INVALID_CREDENTIALS
ACCOUNT_SUSPENDED
INSUFFICIENT_BALANCE
EPISODE_NOT_UNLOCKED
PAYMENT_FAILED
VALIDATION_ERROR
RATE_LIMITED
SERVER_ERROR
MAINTENANCE
```

---

## Testing Endpoints with cURL

### Register User

```bash
curl -X POST http://localhost:4000/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "password": "SecurePassword123!",
    "country": "IR",
    "language": "fa",
    "deviceId": "device-123"
  }'
```

### Login

```bash
curl -X POST http://localhost:4000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "password": "SecurePassword123!",
    "deviceId": "device-123"
  }'
```

### Get Series

```bash
curl -X GET "http://localhost:4000/api/v1/content/series?page=1&pageSize=10&sortBy=trending" \
  -H "Authorization: Bearer <token>"
```

### Track Watch

```bash
curl -X POST http://localhost:4000/api/v1/watch/track \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{
    "episodeId": "ep-1",
    "seconds": 1800,
    "watchedAt": "2025-11-26T10:00:00Z"
  }'
```

### Claim Rewards

```bash
curl -X POST http://localhost:4000/api/v1/crypto/claim \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{
    "amount": "5000000000000000000"
  }'
```

---

## API Documentation

- **Full Backend API**: [BACKEND_API.md](BACKEND_API.md)
- **Mobile API Methods**: [MOBILE_API.md](MOBILE_API.md)
- **Error Codes**: See [Error Handling Guide](../guides/ERROR_CODES.md)
- **Authentication**: See [Authentication Guide](../guides/AUTHENTICATION.md)

---

## See Also

- [Backend API Reference](BACKEND_API.md)
- [Mobile API Methods](MOBILE_API.md)
- [Error Codes Guide](../guides/ERROR_CODES.md)
- [Architecture Overview](../architecture/ARCHITECTURE.md)
- [Postman Collection](https://api.dramabox.com/docs/postman)
