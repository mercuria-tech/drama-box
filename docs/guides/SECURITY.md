# 🔒 Security Practices Guide

> Comprehensive security standards, best practices, and compliance guidelines for **production deployment**

---

## Security Principles

DramaBox is built with security-first principles:

```
┌─────────────────────────────────────────────────┐
│         Security Framework (STRIDE)             │
├──────────────┬──────────────┬──────────────────┤
│    Spoofing  │  Tampering   │   Repudiation    │
│ (Identity)   │  (Data)      │   (Logging)      │
├──────────────┼──────────────┼──────────────────┤
│ Information  │  Denial of   │   Elevation of   │
│ Disclosure   │  Service     │   Privilege      │
└──────────────┴──────────────┴──────────────────┘
```

---

## Authentication & Authorization

### Password Security

```typescript
// Password requirements
const passwordPolicy = {
  minLength: 12,
  requireUppercase: true,
  requireLowercase: true,
  requireNumbers: true,
  requireSpecialChars: true,
  preventReuse: 5,               // Can't reuse last 5 passwords
  expiryDays: 90,                // Reset every 90 days (admin accounts)
  lockoutAttempts: 5,            // Lock after 5 failed attempts
  lockoutDuration: 900           // 15 minute lockout
};

// Bcrypt hashing
import bcrypt from 'bcrypt';

async function hashPassword(password: string): Promise<string> {
  const salt = await bcrypt.genSalt(12);
  return bcrypt.hash(password, salt);
}

async function verifyPassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

// Password validation
function validatePassword(password: string): {valid: boolean, errors: string[]} {
  const errors: string[] = [];
  
  if (password.length < 12) errors.push('Min 12 characters');
  if (!/[A-Z]/.test(password)) errors.push('Needs uppercase');
  if (!/[a-z]/.test(password)) errors.push('Needs lowercase');
  if (!/\d/.test(password)) errors.push('Needs numbers');
  if (!/[!@#$%^&*]/.test(password)) errors.push('Needs special char');
  
  return {
    valid: errors.length === 0,
    errors
  };
}
```

### JWT Security

```typescript
// Secure JWT implementation
import jwt from 'jsonwebtoken';

const tokenConfig = {
  algorithm: 'HS256',              // HMAC-SHA256
  expiresIn: '1h',                 // 1 hour expiration
  issuer: 'dramabox.com',
  audience: 'dramabox-mobile',
  subject: 'auth-token'
};

// Generate token
function generateToken(userId: string, role: string): string {
  return jwt.sign(
    {
      sub: userId,
      role: role,
      iat: Math.floor(Date.now() / 1000),
      aud: tokenConfig.audience
    },
    process.env.JWT_SECRET,
    {
      algorithm: tokenConfig.algorithm,
      expiresIn: tokenConfig.expiresIn,
      issuer: tokenConfig.issuer
    }
  );
}

// Verify token
function verifyToken(token: string): DecodedToken | null {
  try {
    return jwt.verify(token, process.env.JWT_SECRET, {
      algorithms: [tokenConfig.algorithm],
      issuer: tokenConfig.issuer,
      audience: tokenConfig.audience
    }) as DecodedToken;
  } catch (error) {
    logger.warn('Invalid token', { error: error.message });
    return null;
  }
}

// Token rotation
function refreshAccessToken(refreshToken: string): string {
  const decoded = verifyToken(refreshToken);
  if (!decoded) throw new Error('Invalid refresh token');
  
  return generateToken(decoded.sub, decoded.role);
}
```

### Multi-Factor Authentication (MFA)

```typescript
// MFA implementation using TOTP (Time-based One-Time Password)
import speakeasy from 'speakeasy';
import QRCode from 'qrcode';

async function generateMFASecret(userId: string): Promise<{secret: string, qrCode: string}> {
  const secret = speakeasy.generateSecret({
    name: `DramaBox (${userId})`,
    issuer: 'DramaBox',
    length: 32
  });
  
  const qrCode = await QRCode.toDataURL(secret.otpauth_url);
  
  return {
    secret: secret.base32,
    qrCode: qrCode
  };
}

function verifyMFACode(secret: string, code: string): boolean {
  return speakeasy.totp.verify({
    secret: secret,
    encoding: 'base32',
    token: code,
    window: 2  // Allow 2 steps forward/backward
  });
}

// Login with MFA
async function loginWithMFA(email: string, password: string, mfaCode: string): Promise<AuthToken> {
  // 1. Verify password
  const user = await User.findByEmail(email);
  if (!await verifyPassword(password, user.passwordHash)) {
    throw new Error('Invalid credentials');
  }
  
  // 2. Verify MFA
  if (user.mfaEnabled) {
    if (!verifyMFACode(user.mfaSecret, mfaCode)) {
      throw new Error('Invalid MFA code');
    }
  }
  
  // 3. Generate tokens
  return {
    accessToken: generateToken(user.id, user.role),
    refreshToken: generateRefreshToken(user.id)
  };
}
```

---

## Data Protection

### Encryption

```typescript
// AES-256 encryption for sensitive data
import crypto from 'crypto';

const encryptionConfig = {
  algorithm: 'aes-256-gcm',
  keySize: 32,  // 256 bits
  ivSize: 16,   // 128 bits
  tagSize: 16   // 128 bits
};

function encrypt(plaintext: string, encryptionKey: string): string {
  const iv = crypto.randomBytes(encryptionConfig.ivSize);
  const cipher = crypto.createCipheriv(
    encryptionConfig.algorithm,
    Buffer.from(encryptionKey, 'hex'),
    iv
  );
  
  let encrypted = cipher.update(plaintext, 'utf8', 'hex');
  encrypted += cipher.final('hex');
  
  const authTag = cipher.getAuthTag();
  
  // Return: iv + authTag + encrypted
  return `${iv.toString('hex')}:${authTag.toString('hex')}:${encrypted}`;
}

function decrypt(ciphertext: string, encryptionKey: string): string {
  const [ivHex, tagHex, encrypted] = ciphertext.split(':');
  const iv = Buffer.from(ivHex, 'hex');
  const authTag = Buffer.from(tagHex, 'hex');
  
  const decipher = crypto.createDecipheriv(
    encryptionConfig.algorithm,
    Buffer.from(encryptionKey, 'hex'),
    iv
  );
  decipher.setAuthTag(authTag);
  
  let decrypted = decipher.update(encrypted, 'hex', 'utf8');
  decrypted += decipher.final('utf8');
  
  return decrypted;
}

// Usage
const sensitiveData = 'user-phone-number';
const encrypted = encrypt(sensitiveData, process.env.ENCRYPTION_KEY);
const decrypted = decrypt(encrypted, process.env.ENCRYPTION_KEY);
```

### Data at Rest

```bash
# Database encryption (PostgreSQL)
ALTER SYSTEM SET "transparent_data_encryption" = on;
CREATE TABLESPACE encrypted LOCATION '/encrypted/path'
  WITH (encrypt = on);

# Redis encryption
redis-server --tls-port 6379 \
  --tls-cert-file /path/to/cert.pem \
  --tls-key-file /path/to/key.pem

# S3 encryption
aws s3 cp file.txt s3://bucket/ \
  --sse AES256 \
  --sse-kms-key-id arn:aws:kms:region:account:key/id
```

### Data in Transit

```typescript
// Enforce HTTPS
app.use((req, res, next) => {
  if (process.env.NODE_ENV === 'production' && req.header('x-forwarded-proto') !== 'https') {
    return res.redirect(`https://${req.header('host')}${req.url}`);
  }
  next();
});

// Security headers
import helmet from 'helmet';

app.use(helmet.contentSecurityPolicy({
  directives: {
    defaultSrc: ["'self'"],
    scriptSrc: ["'self'", "'unsafe-inline'"],
    styleSrc: ["'self'", "'unsafe-inline'"],
    imgSrc: ["'self'", 'data:', 'https:'],
    connectSrc: ["'self'", process.env.API_URL],
    fontSrc: ["'self'"],
    objectSrc: ["'none'"],
    mediaSrc: ["'self'"],
    frameSrc: ["'none'"]
  }
}));

app.use(helmet.strictTransportSecurity({
  maxAge: 31536000,   // 1 year
  includeSubDomains: true,
  preload: true
}));

app.use(helmet.xssFilter());
app.use(helmet.noSniff());
app.use(helmet.referrerPolicy({ policy: 'strict-origin-when-cross-origin' }));
```

---

## Input Validation & Sanitization

### Request Validation

```typescript
import { body, param, query, validationResult } from 'express-validator';

// Validation middleware
const validateRegister = [
  body('email')
    .isEmail()
    .normalizeEmail()
    .trim(),
  body('password')
    .isLength({ min: 12 })
    .matches(/[A-Z]/)
    .matches(/[a-z]/)
    .matches(/\d/)
    .matches(/[!@#$%^&*]/),
  body('country')
    .isISO31661Alpha2()
    .toUpperCase(),
  body('language')
    .isISO6391()
    .toLowerCase()
];

// Apply validation
app.post('/auth/register', validateRegister, (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }
  
  // Safe to proceed with validated data
});

// Rate limiting per endpoint
import rateLimit from 'express-rate-limit';

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,  // 15 minutes
  max: 5,                    // 5 requests per window
  message: 'Too many attempts, try again later',
  skip: (req) => req.user?.role === 'admin'  // Skip for admins
});

app.post('/auth/login', authLimiter, (req, res) => {
  // Handle login
});
```

### SQL Injection Prevention

```typescript
// Use parameterized queries (Prisma automatically handles this)

// ✅ SAFE: Parameterized
const user = await prisma.user.findUnique({
  where: { email: userEmail }
});

// ❌ UNSAFE: String concatenation (never do this!)
// db.query(`SELECT * FROM users WHERE email = '${userEmail}'`);

// For raw queries, always use parameters
const results = await prisma.$queryRaw`
  SELECT * FROM users WHERE email = ${userEmail}
`;
```

### XSS Prevention

```typescript
// Sanitize output
import DOMPurify from 'isomorphic-dompurify';

function sanitizeUserContent(html: string): string {
  return DOMPurify.sanitize(html, {
    ALLOWED_TAGS: ['b', 'i', 'em', 'strong', 'p', 'br'],
    ALLOWED_ATTR: []
  });
}

// Never use innerHTML with unsanitized data
// ❌ element.innerHTML = userInput;
// ✅ element.innerHTML = sanitizeUserContent(userInput);

// Use textContent for plain text
// ✅ element.textContent = userInput;
```

---

## API Security

### CORS Configuration

```typescript
import cors from 'cors';

const corsOptions = {
  origin: process.env.CORS_ORIGIN?.split(',') || ['http://localhost:3000'],
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  maxAge: 86400  // 24 hours
};

app.use(cors(corsOptions));

// Only allow specific origins in production
if (process.env.NODE_ENV === 'production') {
  corsOptions.origin = [
    'https://app.dramabox.com',
    'https://admin.dramabox.com'
  ];
}
```

### Rate Limiting

```typescript
// Global rate limiter
const globalLimiter = rateLimit({
  windowMs: 60 * 1000,       // 1 minute
  max: 100,                  // 100 requests per minute
  keyGenerator: (req) => req.ip,
  handler: (req, res) => {
    res.status(429).json({
      error: 'Too many requests',
      retryAfter: Math.ceil(req.rateLimit.resetTime / 1000)
    });
  }
});

app.use(globalLimiter);

// Stricter limits for auth endpoints
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5
});

app.post('/auth/login', authLimiter, loginHandler);
```

### API Versioning & Deprecation

```typescript
// API versioning
app.use('/api/v1', routes);
app.use('/api/v2', routesV2);

// Deprecation headers
app.use('/api/v1', (req, res, next) => {
  res.set('Deprecation', 'true');
  res.set('Sunset', new Date(Date.now() + 90 * 24 * 60 * 60 * 1000).toUTCString());
  next();
});
```

---

## Blockchain Security

### Smart Contract Security

```solidity
// Safe contract design patterns

pragma solidity ^0.8.0;

contract DramaBoxRewards {
    // Use SafeMath for overflow protection
    using SafeMath for uint256;
    
    // Checks-Effects-Interactions pattern
    function claim(uint256 amount) public {
        // 1. Checks
        require(amount > 0, "Invalid amount");
        require(balance[msg.sender] >= amount, "Insufficient balance");
        
        // 2. Effects
        balance[msg.sender] = balance[msg.sender].sub(amount);
        totalClaimed = totalClaimed.add(amount);
        
        // 3. Interactions (after state changes!)
        (bool success, ) = payable(msg.sender).call{value: amount}("");
        require(success, "Transfer failed");
    }
    
    // Prevent reentrancy with nonReentrant
    modifier nonReentrant() {
        require(locked == false, "No reentrancy");
        locked = true;
        _;
        locked = false;
    }
    
    // Access control
    modifier onlyOwner() {
        require(msg.sender == owner, "Unauthorized");
        _;
    }
    
    function withdraw() public onlyOwner {
        // Safe withdrawal
    }
}
```

### Private Key Management

```bash
# Never commit private keys
echo "*.key" >> .gitignore
echo ".env" >> .gitignore

# Store in AWS Secrets Manager
aws secretsmanager create-secret \
  --name dramabox/blockchain/deployer-key \
  --secret-string "0x..."

# Retrieve at runtime
export PRIVATE_KEY=$(aws secretsmanager get-secret-value \
  --secret-id dramabox/blockchain/deployer-key \
  --query SecretString \
  --output text)

# Use hardware wallets for production
# - Ledger
# - Trezor
# - MetaMask (MPC)
```

---

## Infrastructure Security

### Network Security

```
┌─────────────────────────────────────────────────┐
│              Internet (Public)                   │
└─────────────────────┬───────────────────────────┘
                      │
              ┌───────▼────────┐
              │  AWS WAF/Shield│
              │  DDoS Protection│
              └───────┬────────┘
                      │
         ┌────────────▼────────────┐
         │  CloudFront CDN         │
         │  SSL/TLS Termination    │
         └────────────┬────────────┘
                      │
         ┌────────────▼────────────────┐
         │  Application Load Balancer  │
         │  Security Groups            │
         └────────────┬────────────────┘
                      │
        ┌─────────────┼──────────────┐
        │             │              │
   ┌────▼──┐     ┌───▼────┐    ┌──▼────┐
   │ API 1 │     │ API 2  │    │ API 3 │
   └───────┘     └────────┘    └───────┘
```

### WAF Rules

```bash
# AWS WAF - Web Application Firewall

# Block common attacks
aws wafv2 create-web-acl \
  --name dramabox-waf \
  --region us-east-1 \
  --default-action Block={} \
  --rules '[
    {
      "Name": "SQLInjectionProtection",
      "Priority": 1,
      "Statement": {"ManagedRuleGroupStatement": {"Vendor": "AWS", "Name": "AWSManagedRulesSQLiRuleSet"}}
    },
    {
      "Name": "XSSProtection", 
      "Priority": 2,
      "Statement": {"ManagedRuleGroupStatement": {"Vendor": "AWS", "Name": "AWSManagedRulesKnownBadInputsRuleSet"}}
    },
    {
      "Name": "RateLimiting",
      "Priority": 3,
      "Statement": {"RateBasedStatement": {"Limit": 2000, "AggregateKeyType": "IP"}}
    }
  ]'
```

### VPC Security

```yaml
# Kubernetes Network Policy
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: api-network-policy
spec:
  podSelector:
    matchLabels:
      app: api
  policyTypes:
  - Ingress
  - Egress
  ingress:
  - from:
    - namespaceSelector:
        matchLabels:
          name: default
    ports:
    - protocol: TCP
      port: 4000
  egress:
  - to:
    - namespaceSelector:
        matchLabels:
          name: default
    ports:
    - protocol: TCP
      port: 5432  # Database
    - protocol: TCP
      port: 6379  # Redis
    - protocol: TCP
      port: 443   # HTTPS
```

---

## Audit & Compliance

### Audit Logging

```typescript
// Comprehensive audit log
interface AuditLog {
  id: string;
  timestamp: Date;
  userId: string;
  action: string;
  resource: string;
  resourceId: string;
  changes: Record<string, any>;
  ipAddress: string;
  userAgent: string;
  status: 'SUCCESS' | 'FAILURE';
  details?: string;
}

async function logAudit(log: AuditLog): Promise<void> {
  // 1. Store in database
  await AuditLog.create(log);
  
  // 2. Send to secure logging service
  await sentry.captureMessage('Audit Event', {
    level: 'info',
    extra: log
  });
  
  // 3. Alert on suspicious activity
  if (log.action === 'admin_user_delete' || 
      log.action === 'database_export') {
    await alertSecurityTeam(log);
  }
}

// Usage
await logAudit({
  id: uuid(),
  timestamp: new Date(),
  userId: user.id,
  action: 'user_password_reset',
  resource: 'user',
  resourceId: user.id,
  changes: { passwordHash: 'changed' },
  ipAddress: req.ip,
  userAgent: req.header('user-agent'),
  status: 'SUCCESS'
});
```

### Compliance Requirements

```
✅ GDPR (EU users)
  - Privacy policy
  - User consent management
  - Right to deletion
  - Data portability

✅ CCPA (California users)
  - Privacy policy
  - Opt-out mechanism
  - Disclosure of data practices

✅ COPPA (Children < 13)
  - Age verification
  - Parental consent
  - Limited data collection

✅ PCI DSS (Payment processing)
  - Secure payment endpoints
  - PCI-compliant payment processing
  - No payment data storage

✅ SOC 2 (Security & Availability)
  - Access controls
  - Audit trails
  - Incident response
```

### Security Audit Checklist

```
Infrastructure:
  [ ] HTTPS/TLS 1.3 enabled
  [ ] WAF rules configured
  [ ] DDoS protection enabled
  [ ] VPC properly segmented
  [ ] Security groups restrictive
  [ ] Secrets encrypted

Application:
  [ ] OWASP Top 10 addressed
  [ ] Input validation enabled
  [ ] SQL injection protected
  [ ] XSS prevention active
  [ ] CSRF tokens implemented
  [ ] Rate limiting enforced

Data:
  [ ] Encryption at rest
  [ ] Encryption in transit
  [ ] Database backups encrypted
  [ ] Log data encrypted
  [ ] PII handled securely

Access:
  [ ] MFA enforced for admins
  [ ] Least privilege principle
  [ ] Access logs retained
  [ ] Regular access reviews
  [ ] Contractor access revoked

Operations:
  [ ] Security patches applied
  [ ] Vulnerability scanning running
  [ ] Incident response plan
  [ ] Security training completed
  [ ] Penetration testing done
```

---

## Incident Response

### Security Incident Response Plan

```
1. Detect & Assess (Immediate)
   └─> Alert security team
   └─> Assess severity
   └─> Determine affected systems
   
2. Contain (< 1 hour)
   └─> Isolate affected systems
   └─> Disable compromised accounts
   └─> Stop data exfiltration
   
3. Investigate (1-24 hours)
   └─> Collect forensic evidence
   └─> Analyze logs
   └─> Determine root cause
   
4. Eradicate (1-7 days)
   └─> Remove malware/vulnerability
   └─> Patch systems
   └─> Update security controls
   
5. Recover (Hours to days)
   └─> Restore from clean backups
   └─> Rebuild systems
   └─> Verify integrity
   
6. Post-Incident (Weeks)
   └─> Notify affected users
   └─> Conduct post-mortem
   └─> Implement improvements
```

---

## Security Resources

### Tools & Services

- **Vulnerability Scanning**: Snyk, OWASP ZAP, Burp Suite
- **Dependency Check**: npm audit, Dependabot
- **SAST**: SonarQube, Checkmarx
- **Secrets Management**: AWS Secrets Manager, HashiCorp Vault
- **Penetration Testing**: OWASP Testing Guide

### Training & Certifications

- OWASP Top 10
- SANS Training
- CompTIA Security+
- CISM

---

## See Also

- [Environment Configuration](ENVIRONMENT.md)
- [Deployment Guide](DEPLOYMENT.md)
- [Monitoring Guide](MONITORING.md)
- [Architecture Overview](../architecture/ARCHITECTURE.md)
