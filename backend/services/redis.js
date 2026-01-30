const Redis = require('ioredis');
require('dotenv').config();

let redis = null;

function getRedis() {
    if (!redis && process.env.REDIS_URL) {
        redis = new Redis(process.env.REDIS_URL, {
            maxRetriesPerRequest: 3,
            retryDelayOnFailover: 100,
            lazyConnect: true
        });

        redis.on('error', (err) => {
            console.error('Redis connection error:', err);
        });
    }
    return redis;
}

/**
 * Cache user session data
 */
async function cacheSession(userId, data, ttlSeconds = 3600) {
    const client = getRedis();
    if (!client) return;

    await client.setex(`session:${userId}`, ttlSeconds, JSON.stringify(data));
}

/**
 * Get cached session
 */
async function getSession(userId) {
    const client = getRedis();
    if (!client) return null;

    const data = await client.get(`session:${userId}`);
    return data ? JSON.parse(data) : null;
}

/**
 * Invalidate session (logout)
 */
async function invalidateSession(userId) {
    const client = getRedis();
    if (!client) return;

    await client.del(`session:${userId}`);
}

/**
 * Add token to blacklist (for logout)
 */
async function blacklistToken(token, ttlSeconds = 3600) {
    const client = getRedis();
    if (!client) return;

    await client.setex(`blacklist:${token}`, ttlSeconds, '1');
}

/**
 * Check if token is blacklisted
 */
async function isTokenBlacklisted(token) {
    const client = getRedis();
    if (!client) return false;

    const result = await client.get(`blacklist:${token}`);
    return result === '1';
}

module.exports = {
    getRedis,
    cacheSession,
    getSession,
    invalidateSession,
    blacklistToken,
    isTokenBlacklisted
};
