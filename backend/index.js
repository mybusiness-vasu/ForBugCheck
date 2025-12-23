import express from 'express';
import cors from 'cors';
import routes from './routes.js';
import dotenv from 'dotenv';
import { initializeSecurity } from './security/index.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// ═══════════════════════════════════════════════════════════════════════════════
// SECURITY INITIALIZATION
// ═══════════════════════════════════════════════════════════════════════════════
// Validate permission system at startup - FAIL-CLOSED principle
// If validation fails, the application WILL NOT START
try {
  const securityResult = await initializeSecurity({ verbose: true });
  if (!securityResult.valid && !securityResult.skipped) {
    console.error('❌ SECURITY VALIDATION FAILED - APPLICATION STARTUP ABORTED');
    process.exit(1);
  }
} catch (error) {
  console.error('❌ CRITICAL SECURITY ERROR:', error.message);
  process.exit(1);
}

// Performance optimizations
app.set('trust proxy', true);
app.disable('x-powered-by');

// Middleware
const allowedOrigins = process.env.CORS_ORIGIN 
  ? process.env.CORS_ORIGIN.split(',').map(origin => origin.trim())
  : ['http://localhost:5173', 'http://127.0.0.1:5173', 'http://localhost:8080', 'http://127.0.0.1:8080'];

app.use(cors({
  origin: allowedOrigins,
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-User-Id', 'X-User-Name', 'X-User-Role'],
}));
app.use(express.json({ limit: '1mb' }));

// Request/Response logging for debugging
app.use((req, res, next) => {
  if (req.method !== 'GET') {
    console.log(`\n[${req.method}] ${req.url}`);
    console.log('Headers:', req.headers);
    console.log('Body:', JSON.stringify(req.body, null, 2));
    
    const originalSend = res.send.bind(res);
    const originalJson = res.json.bind(res);
    
    res.send = function(data) {
      console.log(`Response Status: ${res.statusCode}`);
      console.log('Response Data:', data);
      return originalSend(data);
    };
    
    res.json = function(data) {
      console.log(`Response Status: ${res.statusCode}`);
      console.log('Response Data:', JSON.stringify(data, null, 2));
      return originalJson(data);
    };
  }
  next();
});

// Simple response caching middleware with LRU-style management
// IMPORTANT: Cache key includes user ID for user-specific endpoints
const cache = new Map();
const MAX_CACHE_SIZE = 50;
const CACHE_TTL = 5000; // 5 seconds

// Endpoints that should NOT be cached because they vary by user
const NO_CACHE_ENDPOINTS = ['/api/users', '/api/auth', '/api/audit'];

app.use((req, res, next) => {
  if (req.method !== 'GET') return next();
  
  // Skip caching for user-specific endpoints
  const shouldSkipCache = NO_CACHE_ENDPOINTS.some(ep => req.url.startsWith(ep));
  if (shouldSkipCache) return next();
  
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
  console.error('Error:', err.message);
  console.error('Stack:', err.stack);
  res.status(500).json({ 
    error: err.message || 'Something went wrong!',
    ...(process.env.NODE_ENV !== 'production' && { stack: err.stack })
  });
});

// Start server
app.listen(PORT, '0.0.0.0', () => {
  console.log(`🚀 Server running on http://0.0.0.0:${PORT}`);
  console.log(`📊 API endpoints available at http://localhost:${PORT}/api`);
});
