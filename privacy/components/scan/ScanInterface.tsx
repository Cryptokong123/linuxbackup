'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

interface ScanInterfaceProps {
  brokerCounts: {
    total: number;
    us: number;
    uk: number;
    eu: number;
  };
  existingRemovals: number;
  remainingRemovals: number;
  subscriptionTier: string;
}

export function ScanInterface({
  brokerCounts,
  existingRemovals,
  remainingRemovals,
  subscriptionTier,
}: ScanInterfaceProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const limits = {
    FREE: 10,
    BASIC: 100,
    PRIORITY: 999999,
  };

  const limit = limits[subscriptionTier as keyof typeof limits] || 10;
  const canScanAll = remainingRemovals >= brokerCounts.total;

  const handleStartScan = async () => {
    if (!canScanAll) {
      setError(`You need ${brokerCounts.total - remainingRemovals} more removal requests to scan all brokers. Upgrade your plan or wait for your limit to reset.`);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      // Send to ALL brokers (US, UK, EU)
      const response = await fetch('/api/removals/scan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          regions: ['US', 'UK', 'EU'],
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to start scan');
      }

      // Redirect to removals page
      router.push('/dashboard/removals');
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to start scan');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto">
      {/* Subscription Info */}
      <div className="bg-zinc-800/20 rounded-xl p-6 border border-zinc-700/20 mb-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-lg font-semibold text-white">Your Subscription</h3>
            <p className="text-sm text-gray-400 mt-1">
              {subscriptionTier === 'FREE' ? 'Free Trial' : subscriptionTier.charAt(0) + subscriptionTier.slice(1).toLowerCase()} Plan
            </p>
          </div>
          <div className="text-right">
            <div className="text-3xl font-bold text-blue-400">{remainingRemovals}</div>
            <div className="text-sm text-gray-400">requests remaining</div>
          </div>
        </div>
        
        <div className="w-full h-2 bg-zinc-700/50 rounded-full overflow-hidden mb-2">
          <div 
            className="h-full bg-blue-600 transition-all duration-500"
            style={{ width: `${(remainingRemovals / limit) * 100}%` }}
          />
        </div>
        
        <div className="flex items-center justify-between text-sm text-gray-400">
          <span>{existingRemovals} used</span>
          <span>{limit === 999999 ? 'Unlimited' : `${limit} total`}</span>
        </div>
        
        {subscriptionTier === 'FREE' && (
          <div className="mt-4 p-3 bg-blue-600/20 border border-blue-600/30 rounded-lg">
            <p className="text-sm text-blue-300">
              💡 Upgrade to scan more brokers and get priority support
            </p>
          </div>
        )}
      </div>

      {/* Scan Overview */}
      <div className="bg-zinc-800/20 rounded-xl p-8 border border-zinc-700/20 mb-6">
        <div className="text-center mb-8">
          <h2 className="text-2xl font-bold text-white mb-2">Complete Privacy Scan</h2>
          <p className="text-gray-300">
            Send removal requests to all {brokerCounts.total} data brokers in our database
          </p>
        </div>

        {/* Broker Breakdown */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          <div className="bg-zinc-700/20 rounded-lg p-4 border border-zinc-600/30 text-center">
            <div className="text-3xl font-bold text-blue-400 mb-1">{brokerCounts.us}</div>
            <div className="text-sm text-gray-300">US Brokers</div>
          </div>
          <div className="bg-zinc-700/20 rounded-lg p-4 border border-zinc-600/30 text-center">
            <div className="text-3xl font-bold text-blue-400 mb-1">{brokerCounts.uk}</div>
            <div className="text-sm text-gray-300">UK Brokers</div>
          </div>
          <div className="bg-zinc-700/20 rounded-lg p-4 border border-zinc-600/30 text-center">
            <div className="text-3xl font-bold text-blue-400 mb-1">{brokerCounts.eu}</div>
            <div className="text-sm text-gray-300">EU Brokers</div>
          </div>
        </div>

        {/* Info Box */}
        <div className="bg-blue-600/20 border border-blue-600/30 rounded-lg p-4 mb-6">
          <h3 className="font-semibold text-blue-300 mb-2">Why scan all regions?</h3>
          <ul className="text-sm text-blue-200 space-y-1">
            <li>• Your data may be held by brokers in multiple countries</li>
            <li>• Many brokers operate internationally</li>
            <li>• Comprehensive coverage ensures maximum privacy protection</li>
          </ul>
        </div>

        {error && (
          <div className="mb-6 p-4 bg-red-600/20 border border-red-600/50 rounded-lg text-red-400">
            {error}
          </div>
        )}

        {/* Action Button */}
        <button
          onClick={handleStartScan}
          disabled={loading || !canScanAll}
          className="w-full px-6 py-4 bg-blue-600 text-white text-lg font-semibold rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {loading ? (
            'Starting Scan...'
          ) : !canScanAll ? (
            `Upgrade Required (${brokerCounts.total} requests needed)`
          ) : (
            `Start Complete Scan (${brokerCounts.total} brokers)`
          )}
        </button>

        {!canScanAll && (
          <div className="mt-4 text-center">
            <a
              href="/pricing"
              className="text-blue-400 hover:text-blue-300 text-sm underline"
            >
              View upgrade options →
            </a>
          </div>
        )}
      </div>

      {/* What Happens Next */}
      <div className="bg-zinc-800/20 rounded-xl p-6 border border-zinc-700/20">
        <h3 className="text-lg font-semibold text-white mb-4">What happens next?</h3>
        <div className="space-y-3 text-sm text-gray-300">
          <div className="flex items-start gap-3">
            <span className="text-xl">1️⃣</span>
            <div>
              <div className="font-medium text-white">Emails are generated</div>
              <div className="text-gray-400">Personalized removal requests using your profile data</div>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <span className="text-xl">2️⃣</span>
            <div>
              <div className="font-medium text-white">Requests are sent</div>
              <div className="text-gray-400">Emails sent from your email address to all brokers</div>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <span className="text-xl">3️⃣</span>
            <div>
              <div className="font-medium text-white">Monitor responses</div>
              <div className="text-gray-400">Track broker responses in your inbox</div>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <span className="text-xl">4️⃣</span>
            <div>
              <div className="font-medium text-white">Take action if needed</div>
              <div className="text-gray-400">Some brokers may require additional verification</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
