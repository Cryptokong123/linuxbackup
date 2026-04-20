import { Request, Response, NextFunction } from 'express';
import { clerkClient } from '@clerk/clerk-sdk-node';
import { prisma } from '../config/database';

export interface AuthRequest extends Request {
  userId?: string;
  clerkUserId?: string;
  userEmail?: string;
}

export async function requireAuth(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        error: {
          code: 'UNAUTHORIZED',
          message: 'Missing or invalid authorization header',
        },
      });
    }

    const token = authHeader.substring(7);

    // Verify token with Clerk
    const session = await clerkClient.sessions.verifySession(token, token);
    
    if (!session) {
      return res.status(401).json({
        error: {
          code: 'UNAUTHORIZED',
          message: 'Invalid session token',
        },
      });
    }

    // Get user from Clerk
    const clerkUser = await clerkClient.users.getUser(session.userId);
    const email = clerkUser.emailAddresses[0]?.emailAddress;

    if (!email) {
      return res.status(401).json({
        error: {
          code: 'UNAUTHORIZED',
          message: 'User email not found',
        },
      });
    }

    // Get or create user in database
    let user = await prisma.user.findUnique({
      where: { clerkUserId: clerkUser.id },
    });

    if (!user) {
      user = await prisma.user.create({
        data: {
          clerkUserId: clerkUser.id,
          email,
        },
      });
    }

    req.userId = user.id;
    req.clerkUserId = clerkUser.id;
    req.userEmail = email;

    next();
  } catch (error) {
    console.error('Auth middleware error:', error);
    return res.status(401).json({
      error: {
        code: 'UNAUTHORIZED',
        message: 'Authentication failed',
      },
    });
  }
}
