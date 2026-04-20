'use client';

import { useState, useEffect } from 'react';
import { useUser } from '@clerk/nextjs';

export function EmailConnectionForm() {
  const { user } = useUser();
  const [forwardingEmail, setForwardingEmail] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (user) {
      fetchForwardingEmail();
    }
  }, [user]);

  const fetchForwardingEmail = async () => {
    try {
      const response = await fetch(`/api/email/forward?userId=${user?.id}`);
      const data = await response.json();
      
      if (response.ok) {
        setForwardingEmail(data.forwardingEmail);
      }
    } catch (error) {
      console.error('Error fetching forwarding email:', error);
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(forwardingEmail);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (error) {
      console.error('Failed to copy:', error);
    }
  };

  if (loading) {
    return (
      <div className="bg-[#4a4a4a] rounded-lg p-6 border border-zinc-600">
        <div className="animate-pulse">
          <div className="h-6 bg-zinc-700 rounded w-1/3 mb-4"></div>
          <div className="h-4 bg-zinc-700 rounded w-2/3"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-[#4a4a4a] rounded-lg p-6 border border-zinc-600">
      <h3 className="text-lg font-semibold text-white mb-4">Email Connection</h3>
      
      <div className="space-y-6">
        {/* Forwarding Email */}
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2">
            Your Forwarding Email
          </label>
          <div className="flex items-center gap-2">
            <input
              type="text"
              value={forwardingEmail}
              readOnly
              className="flex-1 px-4 py-2 bg-zinc-700 border border-zinc-600 rounded-lg text-white focus:outline-none"
            />
            <button
              onClick={copyToClipboard}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              {copied ? 'Copied!' : 'Copy'}
            </button>
          </div>
          <p className="text-sm text-gray-400 mt-1">
            Forward broker response emails to this address for automatic processing
          </p>
        </div>

        {/* Setup Instructions */}
        <div>
          <h4 className="font-medium text-white mb-3">Setup Instructions</h4>
          <div className="space-y-4">
            
            {/* Gmail Instructions */}
            <div className="bg-[#404040] rounded-lg p-4 border border-zinc-700">
              <h5 className="font-medium text-white mb-2 flex items-center gap-2">
                <span className="text-xl">📧</span>
                Gmail Setup
              </h5>
              <ol className="text-sm text-gray-300 space-y-1 list-decimal list-inside">
                <li>Go to Gmail Settings → Forwarding and POP/IMAP</li>
                <li>Click "Add a forwarding address"</li>
                <li>Enter: <code className="bg-zinc-600 px-1 rounded">{forwardingEmail}</code></li>
                <li>Create a filter to forward only broker emails</li>
                <li>Set filter criteria: "From contains" common broker domains</li>
              </ol>
            </div>

            {/* Outlook Instructions */}
            <div className="bg-[#404040] rounded-lg p-4 border border-zinc-700">
              <h5 className="font-medium text-white mb-2 flex items-center gap-2">
                <span className="text-xl">📮</span>
                Outlook Setup
              </h5>
              <ol className="text-sm text-gray-300 space-y-1 list-decimal list-inside">
                <li>Go to Outlook Settings → Mail → Forwarding</li>
                <li>Enable forwarding to: <code className="bg-zinc-600 px-1 rounded">{forwardingEmail}</code></li>
                <li>Create rules to forward specific emails</li>
                <li>Set conditions for broker response emails</li>
              </ol>
            </div>

            {/* Manual Forwarding */}
            <div className="bg-[#404040] rounded-lg p-4 border border-zinc-700">
              <h5 className="font-medium text-white mb-2 flex items-center gap-2">
                <span className="text-xl">✋</span>
                Manual Forwarding
              </h5>
              <p className="text-sm text-gray-300">
                You can also manually forward broker response emails to{' '}
                <code className="bg-zinc-600 px-1 rounded">{forwardingEmail}</code>{' '}
                and we'll automatically process them.
              </p>
            </div>
          </div>
        </div>

        {/* Status */}
        <div className="bg-blue-600/20 border border-blue-600/50 rounded-lg p-4">
          <h4 className="font-medium text-blue-300 mb-2">🔄 How It Works</h4>
          <ul className="text-sm text-blue-200 space-y-1">
            <li>• Broker responses are automatically parsed and categorized</li>
            <li>• Removal requests are updated with response status</li>
            <li>• Action items are created for responses requiring your attention</li>
            <li>• You'll see all updates in your dashboard inbox</li>
          </ul>
        </div>
      </div>
    </div>
  );
}