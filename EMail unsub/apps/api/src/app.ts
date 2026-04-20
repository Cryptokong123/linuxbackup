import express, { Application } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import { errorMiddleware } from './middleware/error.middleware';
import { rateLimitMiddleware } from './middleware/rate-limit.middleware';
import { requireAuth } from './middleware/auth.middleware';
import emailAccountsRoutes from './routes/email-accounts.routes';

const app: Application = express();

// Security
app.use(helmet());
app.use(
  cors({
    origin: [
      'http://localhost:3000',
      'http://localhost:3001',
      process.env.FRONTEND_URL || '',
    ].filter(Boolean),
    credentials: true,
  })
);

// Body parsing
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Logging
if (process.env.NODE_ENV === 'development') {
  app.use(morgan('dev'));
}

// Rate limiting
app.use('/api/', rateLimitMiddleware);

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// API routes
app.use('/api/email-accounts', emailAccountsRoutes);

app.get('/api/user', requireAuth, async (req: any, res) => {
  try {
    const { prisma } = await import('./config/database');
    const user = await prisma.user.findUnique({
      where: { id: req.userId },
      select: {
        id: true,
        email: true,
        subscriptionTier: true,
        subscriptionStatus: true,
        unsubscribesUsed: true,
        createdAt: true,
      },
    });

    res.json({ user });
  } catch (error) {
    console.error('Error fetching user:', error);
    res.status(500).json({
      error: {
        code: 'INTERNAL_ERROR',
        message: 'Failed to fetch user',
      },
    });
  }
});

app.get('/api/email-accounts', requireAuth, async (req: any, res) => {
  try {
    const { prisma } = await import('./config/database');
    const emailAccounts = await prisma.emailAccount.findMany({
      where: { userId: req.userId },
      select: {
        id: true,
        email: true,
        provider: true,
        isActive: true,
        lastScannedAt: true,
        createdAt: true,
      },
      orderBy: { createdAt: 'desc' },
    });

    res.json({ emailAccounts });
  } catch (error) {
    console.error('Error fetching email accounts:', error);
    res.status(500).json({
      error: {
        code: 'INTERNAL_ERROR',
        message: 'Failed to fetch email accounts',
      },
    });
  }
});

app.get('/api/subscription/status', requireAuth, async (req: any, res) => {
  try {
    const { prisma } = await import('./config/database');
    const user = await prisma.user.findUnique({
      where: { id: req.userId },
    });

    if (!user) {
      return res.status(404).json({
        error: {
          code: 'USER_NOT_FOUND',
          message: 'User not found',
        },
      });
    }

    const limits = {
      FREE: 50,
      ONE_TIME: 500,
      MONTHLY: -1, // unlimited
    };

    const limit = limits[user.subscriptionTier];
    const isUnlimited = limit === -1;

    res.json({
      tier: user.subscriptionTier,
      status: user.subscriptionStatus,
      unsubscribesUsed: user.unsubscribesUsed,
      unsubscribesLimit: isUnlimited ? null : limit,
      isUnlimited,
    });
  } catch (error) {
    console.error('Error fetching subscription status:', error);
    res.status(500).json({
      error: {
        code: 'INTERNAL_ERROR',
        message: 'Failed to fetch subscription status',
      },
    });
  }
});

// Error handling
app.use(errorMiddleware);

export default app;
