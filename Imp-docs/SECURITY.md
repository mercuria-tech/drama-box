# Security Policy — DramaBox

## 🛡️ Reporting Security Vulnerabilities

If you discover a security vulnerability in DramaBox, **please do not open a public GitHub issue**. Instead, follow the responsible disclosure process below.

### How to Report

1. **Email:** security@dramabox.io (or contact project lead)
2. **Subject:** `[SECURITY] Vulnerability Description`
3. **Include:**
   - Detailed description of the vulnerability
   - Affected component (backend, smart contract, mobile)
   - Steps to reproduce
   - Potential impact
   - Suggested remediation (if you have one)

### Response Timeline

- **Acknowledgment:** Within 24 hours
- **Initial assessment:** Within 48 hours
- **Fix or explanation:** Within 7 days
- **Publication:** After patch is released and merged

---

## 🔐 Security Best Practices

### Development

- [ ] **Never commit secrets** (API keys, private keys, passwords)
  - Use `.env` files (listed in `.gitignore`)
  - Use environment variables in CI/CD pipelines
  - Use AWS Secrets Manager, GCP Secret Manager, or HashiCorp Vault in production

- [ ] **Validate all inputs** (frontend and backend)
  - Use Zod schemas for request validation
  - Reject invalid formats early
  - Return generic error messages (don't leak internal details)

- [ ] **Hash passwords securely**
  - Use bcrypt with cost factor ≥ 12
  - Never log or expose password hashes

- [ ] **Encrypt sensitive data**
  - Private keys: AES-256 encryption
  - Database: encrypt at rest (cloud provider settings)
  - In transit: HTTPS/TLS 1.3

- [ ] **Use HTTPS everywhere**
  - Redirect HTTP → HTTPS
  - Set HSTS header (Strict-Transport-Security)
  - Use security headers:
    - X-Content-Type-Options: nosniff
    - X-Frame-Options: DENY
    - Content-Security-Policy: [restrictive policy]

### Smart Contracts

- [ ] **Use audited libraries** (OpenZeppelin)
- [ ] **Follow security patterns**
  - Checks-effects-interactions (CEI)
  - SafeERC20 for token transfers (avoids non-standard ERC20 issues like USDT)
  - ReentrancyGuard for critical functions
  - Access control (onlyOwner, onlyBackend, etc.)

- [ ] **Emit events for all state changes**
  - Allows monitoring and audit trails

- [ ] **Test edge cases**
  - Zero amounts
  - Maximum values
  - Overflow/underflow (use SafeMath or Solidity 0.8+)
  - Reentrancy attacks

- [ ] **Get professional audit before mainnet**
  - Use reputable firms (Trail of Bits, OpenZeppelin, Consensys Diligence)
  - Budget: $5k-20k+

### Backend API

- [ ] **Rate limiting**
  - Global: 100 requests/min per IP
  - Auth: 5 login attempts per 15 minutes
  - Crypto claims: 1 per transaction (prevent double-spending)

- [ ] **Authentication & authorization**
  - JWT tokens with short expiry (access: 1 hour, refresh: 30 days)
  - Verify token signature on every request
  - Implement role-based access control (RBAC) for admin endpoints

- [ ] **Input validation**
  - Whitelist acceptable values
  - Reject oversized payloads
  - Sanitize user inputs (prevent SQL injection via Prisma, XSS via React)

- [ ] **Error handling**
  - Catch all exceptions
  - Log errors securely (no sensitive data)
  - Return generic error messages to clients

- [ ] **Database security**
  - Use parameterized queries (Prisma does this)
  - Run migrations in controlled environments
  - Use strong passwords for DB connections
  - Restrict DB access (no public internet exposure)

- [ ] **Logging & monitoring**
  - Log authentication events (login, failed attempts)
  - Log financial transactions (coins purchase, claims)
  - Monitor unusual patterns (brute force, high claim volume)
  - Use aggregation (Datadog, ELK) for analysis

### Mobile App

- [ ] **Secure token storage**
  - Use device secure storage (Keychain on iOS, Keystore on Android)
  - Never store in SharedPreferences or AsyncStorage
  - Clear on logout

- [ ] **API communication**
  - HTTPS only (reject insecure connections)
  - Validate SSL certificates (pinning optional for extra security)
  - Use Bearer token in Authorization header

- [ ] **Local data**
  - Don't store sensitive user data on device
  - Encrypt wallet backup phrases if stored locally
  - Clear cache on logout

- [ ] **Permissions**
  - Request minimal permissions (camera, contacts, etc.)
  - Explain why each permission is needed
  - Allow users to revoke permissions

---

## 🔍 Security Audit Checklist

### Before Staging Deployment

- [ ] No hardcoded secrets in code
- [ ] No test credentials in production config
- [ ] All dependencies scanned (npm audit, cargo audit)
- [ ] Database credentials secured (not in repo)
- [ ] JWT secret generated and secured
- [ ] Private keys for blockchain account secured
- [ ] HTTPS configured
- [ ] Rate limiting enabled
- [ ] Input validation on all endpoints
- [ ] Error handling tested (no stack traces in responses)
- [ ] Logging configured (secrets not logged)

### Before Mainnet Deployment

- [ ] Smart contract professional audit completed
- [ ] All backend security checks above ✅
- [ ] Mobile app security review completed
- [ ] Database backups tested
- [ ] Disaster recovery plan documented
- [ ] Security incident response plan in place
- [ ] Monitoring & alerting configured
- [ ] Load testing completed (can handle expected traffic)
- [ ] API documentation reviewed for sensitive endpoints
- [ ] Token contract properly initialized (no test tokens on mainnet)

---

## 🚨 Incident Response

### If a Security Issue is Discovered in Production

1. **Immediate actions** (within 1 hour)
   - Determine scope (affected data, users, systems)
   - Decide: pause service or apply emergency patch
   - Notify team leads (Slack or call)

2. **Short-term** (within 24 hours)
   - Root cause analysis
   - Develop and test fix
   - Deploy fix to production
   - Verify fix resolves issue

3. **Long-term**
   - Post-incident review (why did this happen?)
   - Improve testing/monitoring to catch similar issues
   - Update security documentation
   - Communicate with affected users (if data compromised)

### Communication

- **Internal:** Email team with severity level
- **External:** Publish security advisory (if severe)
- **Timeline:** Be transparent about what happened and steps taken

---

## 🔑 Key Management

### Blockchain Private Keys

- **Generate:** Use ethers.js or similar (never hardcode)
- **Storage:** AWS Secrets Manager, GCP Secret Manager, or encrypted file
- **Access:** Restrict to authorized backend service only
- **Rotation:** Plan for quarterly rotation (setup new key, migrate, retire old key)
- **Backup:** Secure backup (encrypted, cold storage) with access controls

### Database Credentials

- **User:** Create limited-access DB user (not root/admin)
- **Password:** Use strong, random password (24+ characters)
- **Storage:** Environment variables, not in code
- **Rotation:** Change password every 90 days in production

### JWT Secret

- **Generation:** Use Node's `crypto.randomBytes(32).toString('hex')`
- **Storage:** Environment variable, NOT in code
- **Rotation:** Change secret and re-issue tokens every 6 months
- **Backup:** Secure backup for recovery scenarios

### API Keys (Zarinpal, Stripe, etc.)

- **Generation:** From vendor dashboard
- **Storage:** Environment variables
- **Access:** Rotate regularly (quarterly)
- **Monitoring:** Monitor for unusual usage patterns

---

## 🧪 Security Testing

### Manual Testing

- [ ] SQL injection attempts on all inputs
- [ ] XSS attempts (script tags, event handlers)
- [ ] CSRF token validation (if applicable)
- [ ] Authentication bypass (invalid tokens, expired tokens)
- [ ] Authorization bypass (access other users' data)
- [ ] Rate limit enforcement

### Automated Testing

- [ ] Dependency scanning: `npm audit`, `cargo audit`
- [ ] SAST (static analysis): ESLint, Solidity linter
- [ ] DAST (dynamic analysis): OWASP ZAP, Burp Suite
- [ ] Container scanning: Trivy, Grype

### Recommended Tools

- **Dependency scanning:** Dependabot, Snyk, npm audit
- **SAST:** SonarQube, Checkmarx, Fortify
- **DAST:** OWASP ZAP, Burp Suite, Acunetix
- **Infrastructure:** Trivy, Aqua, Qualys
- **Smart contracts:** Slither, MythX, Certora

---

## 📚 Security Resources

- [OWASP Top 10](https://owasp.org/Top10/)
- [OWASP API Security](https://owasp.org/www-project-api-security/)
- [Solidity Security Considerations](https://docs.soliditylang.org/en/latest/security-considerations.html)
- [OpenZeppelin Security Audits](https://docs.openzeppelin.com/security-audits/)
- [CWE/SANS Top 25](https://cwe.mitre.org/top25/)

---

## 📞 Contact

- **Security team:** security@dramabox.io
- **Emergency hotline:** [phone number]
- **Discord:** #security channel (invite-only)

---

**Last updated:** November 26, 2025  
**Next review:** January 26, 2026 (quarterly)

Thank you for helping keep DramaBox secure! 🔒
