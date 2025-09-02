import express, { Application, Request, Response } from 'express';
import dotenv from 'dotenv';
import { testConnection, query } from './database';

// Load environment variables
dotenv.config();

const app: Application = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Routes
app.get('/', (req: Request, res: Response) => {
  res.json({
    message: 'Welcome to TdoApp Backend!',
    timestamp: new Date().toISOString(),
    version: '1.0.0'
  });
});

app.get('/health', async (req: Request, res: Response) => {
  const dbConnected = await testConnection();
  res.json({
    status: 'hsadhsah',
    database: dbConnected ? 'Connected' : 'Disconnected',
    uptime: process.uptime(),
    timestamp: new Date().toISOString()
  });
});

// Test database endpoint
app.get('/db-test', async (req: Request, res: Response) => {
  try {
    const result = await query('SELECT version()');
    res.json({
      success: true,
      message: 'Database connection successful',
      version: result.rows[0].version
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Database connection failed',
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

// Start server
app.listen(PORT, async () => {
  console.log(`🚀 Server is running on port ${PORT}`);
  console.log(`📖 API Documentation: http://localhost:${PORT}`);
  console.log(`💚 Health Check: http://localhost:${PORT}/health`);
  console.log(`🗄️  Database Test: http://localhost:${PORT}/db-test`);
  
  // Test database connection on startup
  console.log('\n🔌 Testing database connection...');
  await testConnection();
});

export default app;
