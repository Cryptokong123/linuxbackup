import { auth } from '@clerk/nextjs/server';
import { redirect } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import Link from 'next/link';
import { StatsCard } from '@/components/dashboard/StatsCard';
import { CompetitorChart } from '@/components/dashboard/CompetitorChart';
import { CombinedRemovalChart } from '@/components/dashboard/CombinedRemovalChart';

export default async function DashboardPage() {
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

  // Check if user has a profile
  const profile = await prisma.privacyProfile.findFirst({
    where: { userId: user.id },
  });

  // Get broker statistics with CCPA/GDPR breakdown
  const totalBrokers = await prisma.dataBroker.count();
  const ccpaBrokers = await prisma.dataBroker.count({
    where: { region: 'US' }
  });
  const gdprBrokers = await prisma.dataBroker.count({
    where: { region: { in: ['EU', 'UK'] } }
  });
  
  // Get removal statistics
  const totalRemovals = await prisma.brokerRemovalRecord.count({
    where: { userId: user.id },
  });
  
  const completedRemovals = await prisma.brokerRemovalRecord.count({
    where: { userId: user.id, status: 'completed' },
  });
  
  const pendingRemovals = await prisma.brokerRemovalRecord.count({
    where: { userId: user.id, status: { in: ['pending', 'sent'] } },
  });
  
  const needsActionRemovals = await prisma.brokerRemovalRecord.count({
    where: { userId: user.id, status: 'needs_action' },
  });

  // If no profile, show onboarding
  if (!profile) {
    return (
      <div className="min-h-screen bg-[#404040] p-6">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-12">
            <h1 className="text-4xl font-bold text-white mb-4">Welcome to Redactr</h1>
            <p className="text-gray-300 text-xl">
              Let's get started by creating your privacy profile
            </p>
          </div>
          
          <div className="bg-zinc-800/50 rounded-xl p-8 border border-zinc-700/50 backdrop-blur-sm">
            <div className="mb-8">
              <h2 className="text-2xl font-semibold text-white mb-3">Why create a profile?</h2>
              <p className="text-gray-300 text-lg">
                Your profile helps us send accurate removal requests to data brokers. 
                The more complete your profile, the better results you'll get.
              </p>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
              <div className="text-center p-6">
                <div className="w-16 h-16 bg-blue-600/20 rounded-full flex items-center justify-center mx-auto mb-4">
                  <svg className="w-8 h-8 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                  </svg>
                </div>
                <h3 className="font-semibold text-white mb-2">Encrypted Storage</h3>
                <p className="text-sm text-gray-400">All data encrypted with AES-256 before storage</p>
              </div>
              <div className="text-center p-6">
                <div className="w-16 h-16 bg-green-600/20 rounded-full flex items-center justify-center mx-auto mb-4">
                  <svg className="w-8 h-8 text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3.055 11H5a2 2 0 012 2v1a2 2 0 002 2 2 2 0 012 2v2.945M8 3.935V5.5A2.5 2.5 0 0010.5 8h.5a2 2 0 012 2 2 2 0 104 0 2 2 0 012-2h1.064M15 20.488V18a2 2 0 012-2h3.064M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <h3 className="font-semibold text-white mb-2">Global Support</h3>
                <p className="text-sm text-gray-400">Works with brokers in US, UK, and EU</p>
              </div>
              <div className="text-center p-6">
                <div className="w-16 h-16 bg-purple-600/20 rounded-full flex items-center justify-center mx-auto mb-4">
                  <svg className="w-8 h-8 text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                  </svg>
                </div>
                <h3 className="font-semibold text-white mb-2">Quick Setup</h3>
                <p className="text-sm text-gray-400">Takes just 5 minutes to complete</p>
              </div>
            </div>
            
            <div className="text-center">
              <Link
                href="/dashboard/profile"
                className="inline-flex items-center px-8 py-4 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transition-colors shadow-lg"
              >
                Create Your Profile
                <svg className="w-5 h-5 ml-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
                </svg>
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#404040] p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-white mb-2">Welcome back!</h1>
          <p className="text-gray-300">Here's your privacy protection status</p>
        </div>
        
        {/* Stats Grid - Professional Pie Charts like Optery */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          {/* Data Brokers Coverage */}
          <div className="space-y-6">
            <StatsCard
              title="Data Brokers Coverage"
              subtitle="Brokers we can remove your data from"
              total={totalBrokers}
              mainMetric={{
                value: totalBrokers,
                label: "Total Brokers",
                color: "#3b82f6"
              }}
              data={[
                { label: "US Brokers (CCPA)", value: ccpaBrokers, color: "#3b82f6" },
                { label: "EU/UK Brokers (GDPR)", value: gdprBrokers, color: "#10b981" },
              ]}
            />
            
            {/* Competitor Comparison */}
            <div className="bg-zinc-800/20 rounded-xl p-6 border border-zinc-700/20">
              <h3 className="text-lg font-semibold text-white mb-1">vs Competitors</h3>
              <p className="text-sm text-gray-400 mb-4">CCPA vs GDPR broker coverage</p>
              <div className="grid grid-cols-4 gap-4">
                <CompetitorChart
                  name="Redactr"
                  ccpaCount={ccpaBrokers}
                  gdprCount={gdprBrokers}
                  total={totalBrokers}
                />
                <CompetitorChart
                  name="Optery"
                  ccpaCount={398}
                  gdprCount={247}
                  total={totalBrokers}
                />
                <CompetitorChart
                  name="Incogni"
                  ccpaCount={120}
                  gdprCount={60}
                  total={totalBrokers}
                />
                <CompetitorChart
                  name="DeleteMe"
                  ccpaCount={500}
                  gdprCount={250}
                  total={totalBrokers}
                />
              </div>
              
              {/* Legend */}
              <div className="flex justify-center gap-6 mt-4 pt-4 border-t border-zinc-700/30">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-blue-500"></div>
                  <span className="text-sm text-gray-300">CCPA (US)</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-green-500"></div>
                  <span className="text-sm text-gray-300">GDPR (EU/UK)</span>
                </div>
              </div>
            </div>
          </div>

          {/* Removal Progress & Status OR Combined Removal Status */}
          {totalRemovals > 0 ? (
            <StatsCard
              title="Removal Progress & Status"
              subtitle="Your data removal progress"
              total={totalRemovals}
              mainMetric={{
                value: completedRemovals,
                label: "Completed Removals",
                color: "#10b981"
              }}
              data={[
                { label: "Profiles Removed / Not Found", value: completedRemovals, color: "#10b981" },
                { label: "Removals in Progress", value: pendingRemovals, color: "#f59e0b" },
                { label: "Removals Pending", value: needsActionRemovals, color: "#ef4444" },
              ]}
            />
          ) : (
            <CombinedRemovalChart
              requestsSent={totalRemovals}
              markedRemoved={completedRemovals}
              totalBrokers={totalBrokers}
            />
          )}
        </div>
        
        {/* Main Content Grid */}
        <div className="grid grid-cols-1 gap-6">
          {/* Actions Required */}
          {needsActionRemovals > 0 && (
            <div className="bg-red-600/10 rounded-xl p-6 border border-red-600/20">
              <h3 className="text-lg font-semibold text-white mb-2">Actions Required</h3>
              <p className="text-sm text-gray-300 mb-4">
                {needsActionRemovals} removal{needsActionRemovals !== 1 ? 's' : ''} need your attention
              </p>
              <Link
                href="/dashboard/removals?filter=needs_action"
                className="block w-full px-4 py-2 bg-red-600 text-white text-center text-sm font-medium rounded-lg hover:bg-red-700 transition-colors"
              >
                View Actions
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
