import { auth } from '@clerk/nextjs/server';
import { redirect } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import { ProfileForm } from '@/components/profile/ProfileForm';
import { ProfileDisplay } from '@/components/profile/ProfileDisplay';
import { encryptionService } from '@/lib/services/encryption-service';
import type { ProfileData } from '@/lib/services/profile-completeness-service';

export default async function ProfilePage() {
  const { userId: clerkUserId } = await auth();
  
  if (!clerkUserId) {
    redirect('/sign-in');
  }

  // Get user from database
  const user = await prisma.user.findUnique({
    where: { clerkUserId },
    select: { id: true },
  });

  if (!user) {
    redirect('/sign-in');
  }

  // Fetch profile from database
  const profile = await prisma.privacyProfile.findFirst({
    where: { userId: user.id },
  });

  let profileData: ProfileData | null = null;
  
  // If profile exists, decrypt it seamlessly using Clerk user ID
  if (profile) {
    try {
      profileData = encryptionService.decryptObject<ProfileData>(
        profile.encryptedData,
        clerkUserId,
        profile.encryptionSalt
      );
    } catch (error) {
      console.error('Error decrypting profile:', error);
      // If decryption fails, treat as no profile (user can create new one)
      profileData = null;
    }
  }

  return (
    <div className="min-h-screen bg-[#404040] p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-white mb-2">My Profile</h1>
          <p className="text-gray-300">
            Manage your personal information used in removal request templates
          </p>
        </div>
        
        {/* Main Content */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Profile Form/Display - Takes up 2/3 */}
          <div className="lg:col-span-2">
            {profileData ? (
              <ProfileDisplay 
                data={profileData}
                completenessScore={profile!.completenessScore}
              />
            ) : (
              <ProfileForm />
            )}
          </div>

          {/* Info Panel - Takes up 1/3 */}
          <div className="space-y-6">
            {/* Template Usage Info */}
            <div className="bg-zinc-800/20 rounded-lg p-6 border border-zinc-700/20">
              <h3 className="text-lg font-semibold text-white mb-4">📧 Template Usage</h3>
              <div className="space-y-3 text-sm text-gray-300">
                <p>
                  This information is used to personalize removal request templates sent to data brokers.
                </p>
                <div className="space-y-2">
                  <div className="flex items-start gap-2">
                    <span className="text-blue-400">•</span>
                    <span>Your name appears in the request subject and body</span>
                  </div>
                  <div className="flex items-start gap-2">
                    <span className="text-blue-400">•</span>
                    <span>Address helps brokers locate your records</span>
                  </div>
                  <div className="flex items-start gap-2">
                    <span className="text-blue-400">•</span>
                    <span>Date of birth may be required for verification</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Security Info */}
            <div className="bg-zinc-800/20 rounded-lg p-6 border border-zinc-700/20">
              <h3 className="text-lg font-semibold text-white mb-4">🔒 Security</h3>
              <div className="space-y-3 text-sm text-gray-300">
                <p>
                  All personal information is encrypted using AES-256-GCM before being stored in our database.
                </p>
                <div className="space-y-2">
                  <div className="flex items-start gap-2">
                    <span className="text-green-400">✓</span>
                    <span>End-to-end encryption</span>
                  </div>
                  <div className="flex items-start gap-2">
                    <span className="text-green-400">✓</span>
                    <span>Zero-knowledge architecture</span>
                  </div>
                  <div className="flex items-start gap-2">
                    <span className="text-green-400">✓</span>
                    <span>Secure key derivation</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Completeness Score */}
            {profile && (
              <div className="bg-zinc-800/20 rounded-lg p-6 border border-zinc-700/20">
                <h3 className="text-lg font-semibold text-white mb-4">📊 Profile Completeness</h3>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-gray-300">Score</span>
                    <span className="text-white font-semibold">{profile.completenessScore}%</span>
                  </div>
                  <div className="w-full bg-zinc-700 rounded-full h-2">
                    <div 
                      className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                      style={{ width: `${profile.completenessScore}%` }}
                    />
                  </div>
                  <p className="text-xs text-gray-400">
                    Higher completeness improves removal request success rates
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
