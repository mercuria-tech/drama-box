# 📊 Monitoring & Observability Guide

> Production monitoring, alerting, and observability setup using **Prometheus, ELK, and Grafana**

---

## Observability Stack

DramaBox implements the three pillars of observability:

```
┌─────────────────────────────────────────────────┐
│          Observability (Three Pillars)          │
├──────────────┬──────────────┬───────────────────┤
│   Metrics    │     Logs     │      Traces       │
│  (What?)     │   (Why?)     │    (How?)         │
├──────────────┼──────────────┼───────────────────┤
│ Prometheus   │ ELK Stack    │ Jaeger/Zipkin     │
│ Datadog      │ Loki         │ AWS X-Ray         │
│ CloudWatch   │ Papertrail   │ New Relic         │
└──────────────┴──────────────┴───────────────────┘
```

---

## Metrics & Monitoring

### Application Metrics

#### Key Performance Indicators (KPIs)

```
API Metrics:
  - Request rate (req/sec)
  - Response time (p50, p95, p99)
  - Error rate (%)
  - Availability (%)

Database Metrics:
  - Query count (queries/sec)
  - Query latency (ms)
  - Connection pool usage (%)
  - Replication lag (ms)

Cache Metrics:
  - Hit rate (%)
  - Eviction rate
  - Memory usage (%)
  - Operations per second

Business Metrics:
  - Active users
  - Episodes watched
  - Revenue
  - Referrals
```

### Infrastructure Metrics

```
Server Metrics:
  - CPU usage (%)
  - Memory usage (%)
  - Disk usage (%)
  - Network bandwidth (Mbps)

Container Metrics:
  - Container count
  - Container restarts
  - CPU limit usage
  - Memory limit usage

Database Metrics:
  - Storage usage (GB)
  - IOPS
  - Connection count
  - Replication status
```

### Prometheus Setup

```yaml
# prometheus.yml
global:
  scrape_interval: 15s
  evaluation_interval: 15s

scrape_configs:
  # Backend API
  - job_name: 'api'
    static_configs:
      - targets: ['api.dramabox.com:9090']
    metrics_path: '/metrics'

  # Database
  - job_name: 'postgres'
    static_configs:
      - targets: ['db.dramabox.com:9187']

  # Redis
  - job_name: 'redis'
    static_configs:
      - targets: ['cache.dramabox.com:9121']

  # Blockchain node
  - job_name: 'blockchain'
    static_configs:
      - targets: ['blockchain.dramabox.com:8545']
```

### Application Metrics Implementation

```typescript
// Backend metrics collection
import { register, Counter, Histogram, Gauge } from 'prom-client';

// Request metrics
const httpRequestDuration = new Histogram({
  name: 'http_request_duration_ms',
  help: 'Duration of HTTP requests in ms',
  labelNames: ['method', 'route', 'status'],
  buckets: [10, 50, 100, 500, 1000, 2000, 5000]
});

const httpRequestTotal = new Counter({
  name: 'http_requests_total',
  help: 'Total HTTP requests',
  labelNames: ['method', 'route', 'status']
});

// Database metrics
const dbQueryDuration = new Histogram({
  name: 'db_query_duration_ms',
  help: 'Duration of database queries',
  labelNames: ['table', 'operation'],
  buckets: [1, 5, 10, 50, 100, 500]
});

const dbConnectionPoolSize = new Gauge({
  name: 'db_connection_pool_size',
  help: 'Current database connection pool size'
});

// Business metrics
const activeUsersGauge = new Gauge({
  name: 'active_users_total',
  help: 'Total active users'
});

const revenueCounter = new Counter({
  name: 'revenue_total_usd',
  help: 'Total revenue in USD',
  labelNames: ['source']
});

// Expose metrics
app.get('/metrics', (req, res) => {
  res.set('Content-Type', register.contentType);
  res.end(register.metrics());
});
```

---

## Logging Strategy

### Structured Logging

```typescript
// Structured logging with Winston
import winston from 'winston';

const logger = winston.createLogger({
  level: process.env.LOG_LEVEL || 'info',
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.errors({ stack: true }),
    winston.format.json()
  ),
  transports: [
    // Console (development)
    new winston.transports.Console({
      format: winston.format.combine(
        winston.format.colorize(),
        winston.format.simple()
      )
    }),
    // File (production)
    new winston.transports.File({
      filename: 'logs/error.log',
      level: 'error'
    }),
    new winston.transports.File({
      filename: 'logs/combined.log'
    })
  ]
});

// Usage
logger.info('User registered', {
  userId: user.id,
  email: user.email,
  timestamp: new Date()
});

logger.error('Payment failed', {
  orderId: order.id,
  error: error.message,
  stack: error.stack
});
```

### Log Aggregation (ELK Stack)

```yaml
# docker-compose.yml - ELK Stack

version: '3.9'

services:
  elasticsearch:
    image: docker.elastic.co/elasticsearch/elasticsearch:8.0.0
    environment:
      - discovery.type=single-node
      - xpack.security.enabled=false
    ports:
      - "9200:9200"
    volumes:
      - es_data:/usr/share/elasticsearch/data

  logstash:
    image: docker.elastic.co/logstash/logstash:8.0.0
    ports:
      - "5000:5000"
    volumes:
      - ./logstash.conf:/usr/share/logstash/pipeline/logstash.conf
    depends_on:
      - elasticsearch

  kibana:
    image: docker.elastic.co/kibana/kibana:8.0.0
    ports:
      - "5601:5601"
    environment:
      - ELASTICSEARCH_HOSTS=http://elasticsearch:9200
    depends_on:
      - elasticsearch

volumes:
  es_data:
```

### Log Levels

```
ERROR   - Critical issues requiring immediate action
WARN    - Potential issues that should be investigated
INFO    - Important application events
DEBUG   - Detailed information for troubleshooting
TRACE   - Very detailed diagnostic information
```

### Log Samples

```json
// User registration
{
  "timestamp": "2025-11-26T10:00:00Z",
  "level": "info",
  "message": "User registered",
  "userId": "user-123",
  "email": "user@example.com",
  "country": "IR",
  "service": "auth",
  "duration_ms": 245
}

// API request
{
  "timestamp": "2025-11-26T10:00:01Z",
  "level": "info",
  "message": "HTTP request",
  "method": "GET",
  "path": "/api/v1/content/series",
  "status": 200,
  "duration_ms": 145,
  "userAgent": "Mozilla/5.0..."
}

// Database error
{
  "timestamp": "2025-11-26T10:00:02Z",
  "level": "error",
  "message": "Database connection failed",
  "error": "ECONNREFUSED",
  "host": "db.example.com",
  "port": 5432,
  "service": "postgres"
}

// Blockchain transaction
{
  "timestamp": "2025-11-26T10:00:03Z",
  "level": "info",
  "message": "Crypto claim submitted",
  "transactionHash": "0x123...",
  "amount": "5000000000000000000",
  "gasPrice": "1000000000",
  "blockNumber": 12345678
}
```

---

## Distributed Tracing

### Trace Implementation

```typescript
// OpenTelemetry tracing
import { NodeTracerProvider } from '@opentelemetry/node';
import { JaegerExporter } from '@opentelemetry/exporter-jaeger';
import { SimpleSpanProcessor } from '@opentelemetry/tracing';

const provider = new NodeTracerProvider();
const exporter = new JaegerExporter({
  host: 'localhost',
  port: 6831
});

provider.addSpanProcessor(new SimpleSpanProcessor(exporter));
provider.register();

const tracer = provider.getTracer('dramabox-api');

// Trace request
app.use((req, res, next) => {
  const span = tracer.startSpan(`HTTP ${req.method} ${req.path}`);
  span.setAttributes({
    'http.method': req.method,
    'http.url': req.url,
    'http.client_ip': req.ip
  });
  
  res.on('finish', () => {
    span.setStatus({ code: res.statusCode });
    span.end();
  });
  
  next();
});

// Trace database queries
tracer.startSpan('db.query', async () => {
  const results = await db.query('SELECT * FROM users');
  return results;
});
```

### Trace Visualization

```
Request Timeline:
├─ HTTP Request (100ms total)
│  ├─ Auth validation (10ms)
│  │  └─ JWT verification (5ms)
│  ├─ Database query (70ms)
│  │  ├─ Connection pool acquisition (2ms)
│  │  ├─ Query execution (65ms)
│  │  └─ Result processing (3ms)
│  └─ Response serialization (20ms)
```

---

## Alerting Strategy

### Alert Rules

```yaml
# prometheus-rules.yml

groups:
  - name: api_alerts
    interval: 30s
    rules:
      # High error rate
      - alert: HighErrorRate
        expr: rate(http_requests_total{status=~"5.."}[5m]) > 0.05
        for: 5m
        annotations:
          summary: "High error rate ({{ $value | humanizePercentage }})"

      # Slow response time
      - alert: SlowResponseTime
        expr: histogram_quantile(0.99, http_request_duration_ms) > 1000
        for: 10m
        annotations:
          summary: "API response time > 1s (p99: {{ $value }}ms)"

      # Database connection issues
      - alert: DbConnectionPoolFull
        expr: db_connection_pool_size / db_connection_pool_max > 0.9
        for: 5m
        annotations:
          summary: "DB connection pool {{ $value | humanizePercentage }} full"

      # High memory usage
      - alert: HighMemoryUsage
        expr: container_memory_usage_bytes / container_spec_memory_limit_bytes > 0.8
        for: 10m
        annotations:
          summary: "Memory usage {{ $value | humanizePercentage }}"

      # Service down
      - alert: ServiceDown
        expr: up{job="api"} == 0
        for: 1m
        annotations:
          summary: "Service is down"

  - name: blockchain_alerts
    rules:
      # Blockchain sync issues
      - alert: BlockchainNotSynced
        expr: blockchain_block_lag > 100
        for: 5m
        annotations:
          summary: "Blockchain {{ $value }} blocks behind"

      # High gas prices
      - alert: HighGasPrice
        expr: blockchain_gas_price > 2000000000
        for: 10m
        annotations:
          summary: "Gas price {{ $value }} exceeded threshold"
```

### Alert Channels

```
┌─────────────────┐
│  Alert Rules    │
│  (Prometheus)   │
└────────┬────────┘
         │
┌────────▼────────────────────────┐
│   Alertmanager (Routing)         │
├────────────┬─────────┬──────────┤
│   Email    │ Slack   │ PagerDuty│
│ (warnings) │(critical)│(critical)│
└────────────┴─────────┴──────────┘
```

### Slack Integration

```yaml
# alertmanager.yml

global:
  slack_api_url: 'https://hooks.slack.com/services/YOUR/WEBHOOK/URL'

route:
  receiver: 'slack-notifications'
  group_by: ['alertname', 'severity']
  group_wait: 10s
  group_interval: 10s
  repeat_interval: 12h

receivers:
  - name: 'slack-notifications'
    slack_configs:
      - channel: '#alerts'
        title: 'DramaBox Alert'
        text: '{{ range .Alerts }}{{ .Annotations.summary }}{{ end }}'
        send_resolved: true
        color: '{{ if eq .Status "firing" }}danger{{ else }}good{{ end }}'
```

---

## Dashboards

### Grafana Dashboards

```json
{
  "dashboard": {
    "title": "DramaBox Production Dashboard",
    "panels": [
      {
        "title": "Request Rate (req/sec)",
        "targets": [
          {
            "expr": "rate(http_requests_total[1m])"
          }
        ]
      },
      {
        "title": "API Response Time (p95)",
        "targets": [
          {
            "expr": "histogram_quantile(0.95, http_request_duration_ms)"
          }
        ]
      },
      {
        "title": "Error Rate (%)",
        "targets": [
          {
            "expr": "rate(http_requests_total{status=~\"5..\"}[5m]) / rate(http_requests_total[5m])"
          }
        ]
      },
      {
        "title": "Database Connections",
        "targets": [
          {
            "expr": "db_connection_pool_size"
          }
        ]
      },
      {
        "title": "Cache Hit Rate (%)",
        "targets": [
          {
            "expr": "rate(cache_hits_total[5m]) / (rate(cache_hits_total[5m]) + rate(cache_misses_total[5m]))"
          }
        ]
      },
      {
        "title": "Active Users",
        "targets": [
          {
            "expr": "active_users_total"
          }
        ]
      },
      {
        "title": "Daily Revenue (USD)",
        "targets": [
          {
            "expr": "increase(revenue_total_usd[1d])"
          }
        ]
      }
    ]
  }
}
```

### Key Dashboards

1. **Overview Dashboard** — High-level system health
2. **API Dashboard** — Request metrics, response times, errors
3. **Database Dashboard** — Connections, queries, replication
4. **Infrastructure Dashboard** — CPU, memory, disk, network
5. **Business Dashboard** — Users, revenue, engagement
6. **Blockchain Dashboard** — Transaction status, gas prices

---

## Health Checks

### API Health Endpoint

```typescript
app.get('/health', (req, res) => {
  const health = {
    status: 'ok',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    checks: {
      database: 'connecting...',
      redis: 'connecting...',
      blockchain: 'connecting...'
    }
  };

  // Check database
  try {
    await db.$queryRaw`SELECT 1`;
    health.checks.database = 'healthy';
  } catch (error) {
    health.checks.database = 'unhealthy';
    health.status = 'degraded';
  }

  // Check Redis
  try {
    await redis.ping();
    health.checks.redis = 'healthy';
  } catch (error) {
    health.checks.redis = 'unhealthy';
    health.status = 'degraded';
  }

  // Check blockchain
  try {
    const blockNumber = await web3.eth.getBlockNumber();
    health.checks.blockchain = 'healthy';
  } catch (error) {
    health.checks.blockchain = 'unhealthy';
  }

  res.status(health.status === 'ok' ? 200 : 503).json(health);
});

// Readiness probe
app.get('/ready', async (req, res) => {
  try {
    await db.$queryRaw`SELECT 1`;
    res.json({ ready: true });
  } catch {
    res.status(503).json({ ready: false });
  }
});

// Liveness probe
app.get('/alive', (req, res) => {
  res.json({ alive: true });
});
```

### Kubernetes Health Checks

```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: api
spec:
  template:
    spec:
      containers:
      - name: api
        livenessProbe:
          httpGet:
            path: /alive
            port: 4000
          initialDelaySeconds: 30
          periodSeconds: 10
        
        readinessProbe:
          httpGet:
            path: /ready
            port: 4000
          initialDelaySeconds: 10
          periodSeconds: 5
```

---

## SLA & Reporting

### Service Level Objectives (SLOs)

```
Availability:        99.9%
Response Time (p95): < 500ms
Error Rate:          < 0.1%
Cache Hit Rate:      > 80%
Database Uptime:     99.99%
```

### Monthly Report

```markdown
# November 2025 - Production Report

## System Availability
- Overall: 99.92% (target: 99.9%)
- Planned downtime: 2h 15m (maintenance)
- Unplanned downtime: 7m (database issue)

## Performance
- Avg response time: 245ms (target: 500ms)
- p95 response time: 580ms
- p99 response time: 1240ms
- API request rate: 450 req/sec (peak)

## Errors
- Total errors: 1,243 (0.08% of 1.5M requests)
- 5xx errors: 145
- 4xx errors: 1,098

## Database
- Query latency (p95): 45ms
- Connection pool avg: 28/100
- Replication lag: < 100ms

## Business Metrics
- Active users: 8,450
- Episodes watched: 45,230
- Revenue: $12,450
- Referrals: 234

## Incidents
- 2025-11-15: Database connection pool exhaustion (resolved in 7m)
```

---

## On-Call Procedures

### Incident Response

```
1. Alert Triggered
   └─> PagerDuty notification
   
2. On-Call Engineer
   ├─> Acknowledge alert (2 min SLA)
   ├─> Check dashboard
   ├─> Check logs
   └─> Determine severity
   
3. Initial Response (P1: <5min, P2: <15min)
   ├─> Stabilize system
   ├─> Update status page
   └─> Create incident ticket
   
4. Root Cause Analysis
   ├─> Investigate logs & metrics
   ├─> Identify root cause
   └─> Implement fix
   
5. Resolution & Post-Mortem
   ├─> Deploy fix
   ├─> Monitor recovery
   ├─> Verify all systems
   └─> Schedule post-mortem
```

### Escalation Path

```
Severity Levels:
  P1 (Critical):    Production down / > 90% users affected
                    → Immediate page
  
  P2 (High):        Partial outage / Significant degradation
                    → Page after 5 min
  
  P3 (Medium):      Performance issues / One service down
                    → Morning review
  
  P4 (Low):         Minor issues / Cosmetic bugs
                    → Backlog
```

---

## See Also

- [Deployment Guide](DEPLOYMENT.md)
- [Security Practices](SECURITY.md)
- [Environment Configuration](ENVIRONMENT.md)
- [Architecture Overview](../architecture/ARCHITECTURE.md)
