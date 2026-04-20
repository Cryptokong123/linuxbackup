import { Router } from 'express';
import { PrismaClient } from '@prisma/client';
import { gmailService } from '../services/gmail.service';
import { authMiddleware } from '../middleware/auth.middleware';

const router = Router();
const prisma = new PrismaClient();

// Get user's email accounts
router.get('/', authMiddleware, async (req, res) => {
  try {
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
    });

    res.json({ emailAccounts });
  } catch (error) {
    console.error('Error fetching email accounts:', error);
    res.status(500).json({ error: 'Failed to fetch email accounts' });
  }
});

// Initiate Gmail OAuth flow
router.get('/connect/gmail', authMiddleware, async (req, res) => {
  try {
    const authUrl = gmailService.getAuthUrl(req.userId!);
    res.json({ authUrl });
  } catch (error) {
    console.error('Error generating auth URL:', error);
    res.status(500).json({ error: 'Failed to generate authorization URL' });
  }
});

// Gmail OAuth callback
router.get('/connect/gmail/callback', async (req, res) => {
  try {
    const { code, state } = req.query;

    if (!code || !state) {
      return res.status(400).json({ error: 'Missing code or state' });
    }

    // Decode state to get userId
    const { userId } = JSON.parse(Buffer.from(state as string, 'base64').toString());

    // Exchange code for tokens
    const tokens = await gmailService.getTokensFromCode(code as string);

    // Get user's email address
    const email = await gmailService.getUserEmail(tokens.access_token!);

    // Check if this email is already connected to another user
    const existingAccount = await prisma.emailAccount.findUnique({
      where: { email },
    });

    if (existingAccount && existingAccount.userId !== userId) {
      return res.status(400).json({
        error: 'This email account is already connected to another user',
      });
    }

    // Check user's tier and account limits
    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: { emailAccounts: true },
    });

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Check account limits based on tier
    const accountLimits = {
      FREE: 1,
      BASIC_MONTHLY: 3,
      BASIC_YEARLY: 3,
      PRO_MONTHLY: Infinity,
      PRO_YEARLY: Infinity,
    };

    const limit = accountLimits[user.subscriptionTier];
    if (user.emailAccounts.length >= limit) {
      return res.status(403).json({
        error: `Your ${user.subscriptionTier} plan allows only ${limit} email account(s). Please upgrade to add more.`,
      });
    }

    // Encrypt and store tokens
    const encryptedCredentials = gmailService.encryptTokens(tokens);

    // Create or update email account
    await prisma.emailAccount.upsert({
      where: { email },
      create: {
        userId,
        email,
        provider: 'GMAIL',
        encryptedCredentials,
        isActive: true,
      },
      update: {
        encryptedCredentials,
        isActive: true,
      },
    });

    // Redirect back to dashboard
    res.redirect(`${process.env.FRONTEND_URL}/dashboard?connected=true`);
  } catch (error) {
    console.error('Error in Gmail callback:', error);
    res.redirect(`${process.env.FRONTEND_URL}/dashboard?error=connection_failed`);
  }
});

// Disconnect email account
router.delete('/:accountId', authMiddleware, async (req, res) => {
  try {
    const { accountId } = req.params;

    // Verify account belongs to user
    const account = await prisma.emailAccount.findFirst({
      where: {
        id: accountId,
        userId: req.userId,
      },
    });

    if (!account) {
      return res.status(404).json({ error: 'Email account not found' });
    }

    // Delete account
    await prisma.emailAccount.delete({
      where: { id: accountId },
    });

    res.json({ message: 'Email account disconnected successfully' });
  } catch (error) {
    console.error('Error disconnecting account:', error);
    res.status(500).json({ error: 'Failed to disconnect email account' });
  }
});

export default router;
