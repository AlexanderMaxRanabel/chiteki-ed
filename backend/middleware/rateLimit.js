const rateLimit = require('express-rate-limit');
const { getRedis } = require('../services/redis');

/**
 * Memory-based rate limiter (fallback when Redis unavailable)
 */
const memoryStore = new Map();

/**
 * Redis-backed rate limit store
 */
class RedisStore {
    constructor(windowMs) {
        this.windowMs = windowMs;
        this.client = getRedis();
    }

    async increment(key) {
        if (!this.client) {
            // Fallback to memory
            const now = Date.now();
            const record = memoryStore.get(key) || { count: 0, resetTime: now + this.windowMs };

            if (now > record.resetTime) {
                record.count = 1;
                record.resetTime = now + this.windowMs;
            } else {
                record.count++;
            }

            memoryStore.set(key, record);
            return { totalHits: record.count, resetTime: new Date(record.resetTime) };
        }

        const multi = this.client.multi();
        multi.incr(key);
        multi.pttl(key);

        const results = await multi.exec();
        const count = results[0][1];
        const ttl = results[1][1];

        if (ttl === -1) {
            await this.client.pexpire(key, this.windowMs);
        }

        return {
            totalHits: count,
            resetTime: new Date(Date.now() + (ttl > 0 ? ttl : this.windowMs))
        };
    }

    async decrement(key) {
        if (!this.client) {
            const record = memoryStore.get(key);
            if (record) record.count = Math.max(0, record.count - 1);
            return;
        }
        await this.client.decr(key);
    }

    async resetKey(key) {
        if (!this.client) {
            memoryStore.delete(key);
            return;
        }
        await this.client.del(key);
    }
}

/**
 * Public API rate limiter (100 req/min per IP)
 */
const publicLimiter = rateLimit({
    windowMs: 60 * 1000, // 1 minute
    max: 100,
    standardHeaders: true,
    legacyHeaders: false,
    message: { error: 'Too many requests, please try again later' },
    keyGenerator: (req) => req.ip,
    store: new RedisStore(60 * 1000)
});

/**
 * Authenticated API rate limiter (1000 req/min per user)
 */
const authenticatedLimiter = rateLimit({
    windowMs: 60 * 1000,
    max: 1000,
    standardHeaders: true,
    legacyHeaders: false,
    message: { error: 'Rate limit exceeded' },
    keyGenerator: (req) => req.user?.id || req.ip,
    store: new RedisStore(60 * 1000)
});

/**
 * Strict limiter for auth endpoints (10 req/min per IP)
 */
const authLimiter = rateLimit({
    windowMs: 60 * 1000,
    max: 10,
    message: { error: 'Too many authentication attempts' },
    keyGenerator: (req) => req.ip,
    store: new RedisStore(60 * 1000)
});

module.exports = {
    publicLimiter,
    authenticatedLimiter,
    authLimiter
};
