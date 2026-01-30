# Horizontal Scaling Architecture

## Design Principles

Chiteki V2 is designed for **stateless horizontal scaling**. This means you can run multiple backend instances behind a load balancer.

## Key Components

### 1. Stateless Backend
- No in-memory sessions
- All session data stored in Redis
- All persistent data in PostgreSQL
- Each request is self-contained (JWT carries auth state)

### 2. Shared State Services
```
┌─────────────┐     ┌─────────────┐     ┌─────────────┐
│  Backend 1  │     │  Backend 2  │     │  Backend N  │
└──────┬──────┘     └──────┬──────┘     └──────┬──────┘
       │                   │                   │
       └───────────────────┼───────────────────┘
                           │
              ┌────────────┴────────────┐
              │                         │
        ┌─────▼─────┐             ┌─────▼─────┐
        │  Redis    │             │ PostgreSQL│
        │ (Sessions)│             │   (Data)  │
        └───────────┘             └───────────┘
```

### 3. Load Balancer Configuration
- Health check endpoint: `GET /health`
- Session affinity: **Not required** (stateless)
- Connection draining: 30 seconds

## Scaling Recommendations

| Users/Day  | Backend Instances | Redis   | PostgreSQL |
|------------|-------------------|---------|------------|
| < 10k      | 1-2               | 1 node  | db.t3.small |
| 10k-100k   | 2-4               | 2 nodes | db.t3.medium |
| 100k-1M    | 4-10              | 3 nodes | db.r5.large |
| 1M+        | 10+               | Cluster | db.r5.xlarge + Read Replicas |

## Rate Limiting Strategy

Rate limits are enforced per-IP (public) and per-user (authenticated) using Redis as the backing store. This ensures consistent limits across all backend instances.

| Endpoint Type | Limit | Window |
|---------------|-------|--------|
| Public API    | 100   | 1 min  |
| Authenticated | 1000  | 1 min  |
| Auth (login)  | 10    | 1 min  |

## Database Connection Pooling

Each backend instance maintains a connection pool:
- Pool size: 20 connections
- Idle timeout: 30 seconds

For very high scale, consider using **PgBouncer** in front of PostgreSQL.
