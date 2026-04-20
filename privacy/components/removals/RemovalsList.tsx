'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

interface Removal {
  id: string;
  status: string;
  requestSentAt: Date | null;
  responseReceivedAt: Date | null;
  unsubscribedAt: Date | null;
  broker: {
    id: string;
    name: string;
    category: string;
    contactEmail: string;
  };
}

interface RemovalsListProps {
  removals: Removal[];
}

export function RemovalsList({ removals }: RemovalsListProps) {
  const router = useRouter();
  const [loading, setLoading] = useState<string | null>(null);
  const [filter, setFilter] = useState<string>('all');

  const handleUnsubscribe = async (brokerId: string, action: 'unsubscribe' | 'resubscribe') => {
    setLoading(brokerId);
    
    try {
      const response = await fetch('/api/removals/unsubscribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ brokerId, action }),
      });

      if (response.ok) {
        router.refresh(); // Refresh the page to show updated data
      } else {
        const data = await response.json();
        alert(data.error || 'Failed to update subscription');
      }
    } catch (error) {
      alert('Failed to update subscription');
    } finally {
      setLoading(null);
    }
  };

  // Filter removals based on selected filter
  const filteredRemovals = removals.filter(removal => {
    switch (filter) {
      case 'active':
        return !removal.unsubscribedAt;
      case 'unsubscribed':
        return removal.unsubscribedAt;
      case 'needs_action':
        return removal.status === 'needs_action';
      case 'completed':
        return removal.status === 'completed';
      default:
        return true;
    }
  });

  if (removals.length === 0) {
    return (
      <div className="bg-zinc-800/20 rounded-xl p-12 border border-zinc-700/20 text-center">
        <span className="text-6xl mb-4 block">📋</span>
        <h2 className="text-2xl font-bold text-white mb-2">No Removal Requests Yet</h2>
        <p className="text-gray-300 mb-6">
          Start by creating your profile and running a privacy scan
        </p>
        <a
          href="/dashboard/scan"
          className="inline-block px-6 py-3 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 transition-colors"
        >
          Start Privacy Scan
        </a>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Filter Tabs */}
      <div className="flex flex-wrap gap-2">
        {[
          { key: 'all', label: 'All', count: removals.length },
          { key: 'active', label: 'Active', count: removals.filter(r => !r.unsubscribedAt).length },
          { key: 'unsubscribed', label: 'Unsubscribed', count: removals.filter(r => r.unsubscribedAt).length },
          { key: 'needs_action', label: 'Needs Action', count: removals.filter(r => r.status === 'needs_action').length },
          { key: 'completed', label: 'Completed', count: removals.filter(r => r.status === 'completed').length },
        ].map(tab => (
          <button
            key={tab.key}
            onClick={() => setFilter(tab.key)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              filter === tab.key
                ? 'bg-zinc-800/20 text-white border border-zinc-700/20'
                : 'bg-zinc-700/20 text-gray-300 hover:bg-zinc-700/40 border border-zinc-600/30'
            }`}
          >
            {tab.label} ({tab.count})
          </button>
        ))}
      </div>

      {/* Removals Table */}
      <div className="bg-zinc-800/20 rounded-xl border border-zinc-700/20 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-zinc-700/20 border-b border-zinc-600/30">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">
                  Broker
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">
                  Sent Date
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">
                  Response
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-600/30">
              {filteredRemovals.map((removal) => (
                <tr key={removal.id} className="hover:bg-zinc-700/20">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-white">{removal.broker.name}</div>
                    <div className="text-sm text-gray-400">{removal.broker.category}</div>
                    {removal.unsubscribedAt && (
                      <div className="text-xs text-orange-400 mt-1">
                        Unsubscribed {new Date(removal.unsubscribedAt).toLocaleDateString()}
                      </div>
                    )}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <StatusBadge status={removal.status} unsubscribed={!!removal.unsubscribedAt} />
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-300">
                    {removal.requestSentAt ? new Date(removal.requestSentAt).toLocaleDateString() : '-'}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-300">
                    {removal.responseReceivedAt ? new Date(removal.responseReceivedAt).toLocaleDateString() : '-'}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm">
                    <div className="flex items-center gap-2">
                      {/* Email Broker Button */}
                      <a
                        href={`mailto:${removal.broker.contactEmail}`}
                        className="text-blue-400 hover:text-blue-300 text-xs"
                        title="Email broker directly"
                      >
                        📧
                      </a>
                      
                      {/* Unsubscribe/Resubscribe Button */}
                      {removal.unsubscribedAt ? (
                        <button
                          onClick={() => handleUnsubscribe(removal.broker.id, 'resubscribe')}
                          disabled={loading === removal.broker.id}
                          className="px-2 py-1 bg-green-600 text-white text-xs rounded hover:bg-green-700 transition-colors disabled:opacity-50"
                        >
                          {loading === removal.broker.id ? '...' : 'Resubscribe'}
                        </button>
                      ) : (
                        <button
                          onClick={() => handleUnsubscribe(removal.broker.id, 'unsubscribe')}
                          disabled={loading === removal.broker.id}
                          className="px-2 py-1 bg-orange-600 text-white text-xs rounded hover:bg-orange-700 transition-colors disabled:opacity-50"
                        >
                          {loading === removal.broker.id ? '...' : 'Unsubscribe'}
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {filteredRemovals.length === 0 && (
        <div className="text-center py-8 text-gray-400">
          No removal requests match the selected filter.
        </div>
      )}

      {/* Help Text */}
      <div className="bg-blue-600/20 border border-blue-600/50 rounded-lg p-4">
        <h4 className="font-medium text-blue-300 mb-2">💡 Managing Your Requests</h4>
        <ul className="text-sm text-blue-200 space-y-1">
          <li>• <strong>Unsubscribe:</strong> Stop future removal requests to this broker</li>
          <li>• <strong>Email Direct:</strong> Contact the broker directly about your request</li>
          <li>• <strong>Resubscribe:</strong> Include this broker in future scans again</li>
          <li>• <strong>Status Updates:</strong> Automatically updated when brokers respond to your forwarded emails</li>
        </ul>
      </div>
    </div>
  );
}

function StatusBadge({ status, unsubscribed }: { status: string; unsubscribed: boolean }) {
  if (unsubscribed) {
    return (
      <span className="px-2 py-1 text-xs font-medium rounded border bg-orange-600/20 text-orange-400 border-orange-600/50">
        Unsubscribed
      </span>
    );
  }

  const styles = {
    pending: 'bg-yellow-600/20 text-yellow-400 border-yellow-600/50',
    sent: 'bg-blue-600/20 text-blue-400 border-blue-600/50',
    completed: 'bg-green-600/20 text-green-400 border-green-600/50',
    needs_action: 'bg-red-600/20 text-red-400 border-red-600/50',
    rejected: 'bg-gray-600/20 text-gray-400 border-gray-600/50',
    failed: 'bg-red-600/20 text-red-400 border-red-600/50',
  };
  
  const labels = {
    pending: 'Pending',
    sent: 'Sent',
    completed: 'Completed',
    needs_action: 'Needs Action',
    rejected: 'Rejected',
    failed: 'Failed',
  };
  
  return (
    <span className={`px-2 py-1 text-xs font-medium rounded border ${styles[status as keyof typeof styles] || styles.pending}`}>
      {labels[status as keyof typeof labels] || status}
    </span>
  );
}