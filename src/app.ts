import express, { Request, Response, NextFunction } from 'express';
import helmet from 'helmet';
import morgan from 'morgan';
import cookieParser from 'cookie-parser';
import dotenv from 'dotenv';
import { ZodError } from 'zod';
import taskRoutes from './routes/taskRoutes';
import authRoutes from './routes/authRoutes';
import { AppError } from './utils/AppError';
import { logger } from './utils/logger';
import { apiLimiter } from './middlewares/rateLimiter';
import swaggerUi from 'swagger-ui-express';
import { swaggerSpec } from './swagger';

dotenv.config();

const app = express();

app.use(helmet());
app.use(morgan('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// API rate limiting (skip in development)
if (process.env.NODE_ENV === 'production') {
  app.use('/api/', apiLimiter);
}

// CORS for credential-based requests
app.use((req, res, next) => {
  const origin = req.headers.origin || req.headers.referer?.split('/').slice(0, 3).join('/');
  const allowedOrigins: string[] = [
    'http://localhost:5173',
    'http://127.0.0.1:5173'
  ];

  if (process.env.FRONTEND_URL) {
    allowedOrigins.push(process.env.FRONTEND_URL);
  }

  if (origin && allowedOrigins.includes(origin)) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Access-Control-Allow-Credentials', 'true');
  }

  res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization');
  res.setHeader('Access-Control-Allow-Methods', 'GET,POST,PUT,DELETE,OPTIONS');

  if (req.method === 'OPTIONS') return res.sendStatus(204);
  next();
});

app.get('/', (_req: Request, res: Response) => {
  res.status(200).json({
    message: 'Scalable REST API is running',
    endpoints: ['/health', '/api/auth/register', '/api/auth/login', '/api/auth/refresh', '/api/auth/logout', '/api/v1/tasks']
  });
});

app.get('/health', (_req: Request, res: Response) => {
  res.status(200).json({ status: 'ok' });
});

app.use('/api/auth', authRoutes);
app.use('/api/v1/tasks', taskRoutes);
// Swagger UI (if dependencies are installed)
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
  if (err instanceof AppError) {
    logger.warn(`AppError [${err.statusCode}]: ${err.message}`);
    return res.status(err.statusCode).json({ success: false, error: err.message });
  }

  if (err instanceof ZodError) {
    logger.warn(`Validation Error: ${err.issues[0]?.message}`);
    return res.status(400).json({ success: false, error: err.issues[0]?.message || 'Validation failed' });
  }

  if (err instanceof Error) {
    logger.error(`Error: ${err.message}`, { stack: err.stack });
    return res.status(500).json({ success: false, error: 'Internal Server Error' });
  }

  logger.error('Unknown error', { err });
  return res.status(500).json({ success: false, error: 'Internal Server Error' });
});

export default app;
