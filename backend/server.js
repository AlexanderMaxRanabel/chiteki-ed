const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const apiRoutes = require('./routes/api');
const authRoutes = require('./routes/auth');
const { publicLimiter, authLimiter } = require('./middleware/rateLimit');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use('/uploads', express.static('uploads'));

// Rate limiting
app.use('/api', publicLimiter);
app.use('/auth', authLimiter);

// Routes
app.use('/api', apiRoutes);
app.use('/auth', authRoutes);

// Health check (for load balancers)
app.get('/health', (req, res) => {
  res.json({ status: 'healthy', timestamp: new Date().toISOString() });
});

// Base Route
app.get('/', (req, res) => {
  res.json({
    name: 'Chiteki V2 API',
    version: '2.0.0',
    docs: '/api/docs'
  });
});

// Start Server
app.listen(PORT, () => {
  console.log(`🚀 Chiteki V2 Server running on port ${PORT}`);
});
