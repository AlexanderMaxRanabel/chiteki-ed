const { Pool } = require('pg');
require('dotenv').config();

// Detect if using hosted Postgres providers that require SSL
const databaseUrl = process.env.DATABASE_URL || '';
const isHostedProvider = databaseUrl.includes('neon.tech') ||
    databaseUrl.includes('supabase.co') ||
    databaseUrl.includes('railway.app') ||
    databaseUrl.includes('sslmode=require');

// Build pool config
const poolConfig = {
    connectionString: process.env.DATABASE_URL,
    max: 20, // Connection pool size for high throughput
    idleTimeoutMillis: 30000,
    connectionTimeoutMillis: 5000, // Increased for remote connections
};

// Add SSL config for hosted providers
if (isHostedProvider) {
    poolConfig.ssl = {
        rejectUnauthorized: false // Required for Neon/Supabase
    };
}

// Only create pool if DATABASE_URL is set
const pool = process.env.DATABASE_URL ? new Pool(poolConfig) : null;

// Graceful shutdown
process.on('SIGTERM', () => {
    if (pool) pool.end();
});

module.exports = {
    query: (text, params) => {
        if (!pool) throw new Error('Database not configured. Set DATABASE_URL in environment.');
        return pool.query(text, params);
    },
    getClient: () => {
        if (!pool) throw new Error('Database not configured. Set DATABASE_URL in environment.');
        return pool.connect();
    },
    pool,
    isConnected: () => !!pool
};
