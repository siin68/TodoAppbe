import express, { Application, Request, Response } from 'express';
import dotenv from 'dotenv';
import { testConnection } from './prisma';
import { authRoutes } from './routes/authRoutes';
import { userRoutes } from './routes/userRoutes';

// Load environment variables
dotenv.config();

const app: Application = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Basic routes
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
    status: 'OK',
    database: dbConnected ? 'Connected' : 'Disconnected',
    uptime: process.uptime(),
    timestamp: new Date().toISOString()
  });
});

// API Routes
app.use('/auth', authRoutes);
app.use('/users', userRoutes);

// 404 handler
app.use('*', (req: Request, res: Response) => {
  res.status(404).json({
    success: false,
    message: 'Route not found'
  });
});

// Error handler
app.use((error: any, req: Request, res: Response, next: any) => {
  console.error('Error:', error);
  res.status(500).json({
    success: false,
    message: 'Internal server error',
    error: process.env.NODE_ENV === 'development' ? error.message : undefined
  });
});

// Start server
app.listen(PORT, async () => {
  console.log(`\n🚀 Server is running on port ${PORT}`);
  console.log(`📄 API Documentation: http://localhost:${PORT}`);
  
  // Test database connection
  const dbConnected = await testConnection();
  if (dbConnected) {
    console.log('✅ Database connected successfully');
  } else {
    console.log('❌ Database connection failed');
  }
  
  console.log(`\n📋 Available endpoints:`);
  console.log(`  GET  /                    - Welcome message`);
  console.log(`  GET  /health              - Health check`);
  console.log(`  POST /auth/register       - User registration`);
  console.log(`  POST /auth/login          - User login`);
  console.log(`  GET  /auth/me             - Get current user info (protected)`);
  console.log(`  POST /auth/change-password - Change password (protected)`);
  console.log(`  GET  /users               - Get all users (protected)`);
  console.log(`  GET  /users/count         - Get user count (protected)`);
  console.log(`  GET  /users/:id           - Get user by ID (protected)`);
  console.log(`  PUT  /users/profile       - Update profile (protected)`);
  console.log(`  DELETE /users/account     - Delete account (protected)`);
  console.log(`\n`);
});

export default app;
