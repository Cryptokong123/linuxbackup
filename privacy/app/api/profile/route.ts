import { auth } from '@clerk/nextjs/server';
import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { encryptionService } from '@/lib/services/encryption-service';
import { profileCompletenessService, type ProfileData } from '@/lib/services/profile-completeness-service';

/**
 * GET /api/profile
 * Get user's encrypted profile
 */
export async function GET() {
  try {
    const { userId: clerkUserId } = await auth();
    
    if (!clerkUserId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Get user from database
    const user = await prisma.user.findUnique({
      where: { clerkUserId },
      include: { PrivacyProfile: true },
    });

    if (!user || !user.PrivacyProfile[0]) {
      return NextResponse.json({ profile: null }, { status: 200 });
    }

    const profile = user.PrivacyProfile[0];

    // Decrypt profile data using user's Clerk ID
    const decryptedData = encryptionService.decryptObject<ProfileData>(
      profile.encryptedData,
      clerkUserId,
      profile.encryptionSalt
    );

    return NextResponse.json({
      profile: {
        ...decryptedData,
        completenessScore: profile.completenessScore,
        lastUpdated: profile.updatedAt,
      },
    });
  } catch (error) {
    console.error('Error fetching profile:', error);
    return NextResponse.json(
      { error: 'Failed to fetch profile' },
      { status: 500 }
    );
  }
}

/**
 * POST /api/profile
 * Create or update user's profile
 */
export async function POST(request: Request) {
  try {
    const { userId: clerkUserId } = await auth();
    
    if (!clerkUserId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const profileData: ProfileData = body.profile;

    // Validate required fields
    if (!profileCompletenessService.meetsMinimumRequirements(profileData)) {
      const missing = profileCompletenessService.getMissingRequiredFields(profileData);
      return NextResponse.json(
        { 
          error: 'Missing required fields',
          missingFields: missing,
        },
        { status: 400 }
      );
    }

    // Ensure User record exists (fallback if webhook didn't create it)
    let user = await prisma.user.findUnique({
      where: { clerkUserId },
    });

    if (!user) {
      console.log('User not found, creating:', clerkUserId);
      user = await prisma.user.create({
        data: {
          clerkUserId,
          email: `${clerkUserId}@clerk.temp`, // Temporary email
          subscriptionTier: 'FREE',
          subscriptionStatus: 'active',
        },
      });
      console.log('Created user record:', user.id);
    }

    // Calculate completeness score
    const completenessScore = profileCompletenessService.calculateScore(profileData);

    // Generate salt and encrypt profile data using user's Clerk ID
    const salt = encryptionService.generateSalt();
    const encryptedData = encryptionService.encryptObject(profileData, clerkUserId, salt);

    // Upsert profile using the database user ID
    const existingProfile = await prisma.privacyProfile.findFirst({
      where: { userId: user.id },
    });

    let profile;
    if (existingProfile) {
      profile = await prisma.privacyProfile.update({
        where: { id: existingProfile.id },
        data: {
          encryptedData,
          encryptionSalt: salt,
          completenessScore,
        },
      });
    } else {
      profile = await prisma.privacyProfile.create({
        data: {
          id: `profile_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
          userId: user.id,
          encryptedData,
          encryptionSalt: salt,
          completenessScore,
        },
      });
    }

    return NextResponse.json({
      success: true,
      completenessScore,
      suggestions: profileCompletenessService.getSuggestions(profileData),
      profile: {
        id: profile.id,
        completenessScore: profile.completenessScore,
        lastUpdated: profile.updatedAt,
      },
    });
  } catch (error) {
    console.error('Error saving profile:', error);
    return NextResponse.json(
      { error: 'Failed to save profile' },
      { status: 500 }
    );
  }
}

/**
 * DELETE /api/profile
 * Delete user's profile
 */
export async function DELETE() {
  try {
    const { userId: clerkUserId } = await auth();
    
    if (!clerkUserId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Get user from database
    const user = await prisma.user.findUnique({
      where: { clerkUserId },
    });

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    await prisma.privacyProfile.deleteMany({
      where: { userId: user.id },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting profile:', error);
    return NextResponse.json(
      { error: 'Failed to delete profile' },
      { status: 500 }
    );
  }
}
