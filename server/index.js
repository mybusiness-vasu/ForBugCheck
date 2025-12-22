import express from 'express';
import cors from 'cors';
import routes from './routes.js';
import dotenv from 'dotenv';
dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// Performance optimizations
app.set('trust proxy', true);
app.disable('x-powered-by');

// Middleware
const allowedOrigins = process.env.CORS_ORIGIN 
  ? process.env.CORS_ORIGIN.split(',').map(origin => origin.trim())
  : ['http://localhost:5173', 'http://127.0.0.1:5173', 'http://localhost:8081'];

app.use(cors({
  origin: allowedOrigins,
  credentials: true,
}));
app.use(express.json({ limit: '1mb' }));

// Simple response caching middleware with LRU-style management
const cache = new Map();
const MAX_CACHE_SIZE = 50;
const CACHE_TTL = 5000; // 5 seconds

app.use((req, res, next) => {
  if (req.method !== 'GET') return next();
  
  const key = req.url;
  const cached = cache.get(key);
  
  if (cached && Date.now() - cached.timestamp < CACHE_TTL) {
    return res.json(cached.data);
  }
  
  const originalJson = res.json.bind(res);
  res.json = (data) => {
    // Implement simple LRU: if cache is full, remove oldest entry
    if (cache.size >= MAX_CACHE_SIZE) {
      const firstKey = cache.keys().next().value;
      cache.delete(firstKey);
    }
    cache.set(key, { data, timestamp: Date.now() });
    return originalJson(data);
  };
  
  next();
});

// Routes
app.use('/api', routes);

// Clear expired cache entries periodically
setInterval(() => {
  const now = Date.now();
  for (const [key, value] of cache.entries()) {
    if (now - value.timestamp > CACHE_TTL) {
      cache.delete(key);
    }
  }
}, 30000); // Check every 30 seconds

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', message: 'Microfinance API is running' });
});

// Error handling
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Something went wrong!' });
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
  console.log(`📊 API endpoints available at http://localhost:${PORT}/api`);
});
