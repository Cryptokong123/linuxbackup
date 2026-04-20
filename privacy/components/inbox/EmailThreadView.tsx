'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';

interface Message {
  id: string;
  direction: 'sent' | 'received';
  subject: string;
  from: string;
  fromName?: string;
  to: string;
  sentAt: string;
  bodyText: string;
  bodyHtml?: string;
  isRead: boolean;
  responseCategory?: string;
  extractedActions?: Array<{
    type: string;
    description: string;
    url?: string;
  }>;
}

interface ThreadData {
  broker: {
    id: string;
    name: string;
    contactEmail: string;
  };
  removalRecord: {
    id: string;
    status: string;
    requestSentAt?: string;
    responseReceivedAt?: string;
    responseCategory?: string;
  };
  messages: Message[];
}

export function EmailThreadView({ removalRecordId }: { removalRecordId: string }) {
  const [thread, setThread] = useState<ThreadData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchThread();
  }, [removalRecordId]);

  const fetchThread = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(`/api/inbox/thread/${removalRecordId}`);
      if (!response.ok) {
        throw new Error('Failed to fetch thread');
      }
      const data = await response.json();
      setThread(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load thread');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="bg-[#4a4a4a] rounded-lg p-12 border border-zinc-600 text-center">
        <div className="text-gray-400">Loading conversation...</div>
      </div>
    );
  }

  if (error || !thread) {
    return (
      <div className="bg-red-600/20 rounded-lg p-6 border border-red-600/50">
        <div className="text-red-300">{error || 'Thread not found'}</div>
        <Link href="/dashboard/inbox" className="text-blue-400 hover:underline mt-4 inline-block">
          ← Back to Inbox
        </Link>
      </div>
    );
  }

  return (
    <div>
      {/* Header */}
      <div className="mb-6">
        <Link href="/dashboard/inbox" className="text-blue-400 hover:underline mb-4 inline-block">
          ← Back to Inbox
        </Link>
        <h1 className="text-3xl font-bold text-white">{thread.broker.name}</h1>
        <p className="text-gray-300 mt-2">{thread.broker.contactEmail}</p>
      </div>

      {/* Status Card */}
      <div className="bg-[#4a4a4a] rounded-lg p-6 border border-zinc-600 mb-6">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div>
            <div className="text-sm text-gray-400">Status</div>
            <div className="text-white font-medium capitalize">{thread.removalRecord.status.replace('_', ' ')}</div>
          </div>
          <div>
            <div className="text-sm text-gray-400">Request Sent</div>
            <div className="text-white font-medium">
              {thread.removalRecord.requestSentAt
                ? new Date(thread.removalRecord.requestSentAt).toLocaleDateString()
                : 'Not sent'}
            </div>
          </div>
          <div>
            <div className="text-sm text-gray-400">Response Received</div>
            <div className="text-white font-medium">
              {thread.removalRecord.responseReceivedAt
                ? new Date(thread.removalRecord.responseReceivedAt).toLocaleDateString()
                : 'No response'}
            </div>
          </div>
          <div>
            <div className="text-sm text-gray-400">Messages</div>
            <div className="text-white font-medium">{thread.messages.length}</div>
          </div>
        </div>
      </div>

      {/* Messages */}
      <div className="space-y-4">
        {thread.messages.map((message) => (
          <div
            key={message.id}
            className={`rounded-lg p-6 border ${
              message.direction === 'sent'
                ? 'bg-blue-600/10 border-blue-600/50 ml-12'
                : 'bg-[#4a4a4a] border-zinc-600 mr-12'
            }`}
          >
            {/* Message Header */}
            <div className="flex items-start justify-between mb-4">
              <div>
                <div className="font-semibold text-white mb-1">
                  {message.direction === 'sent' ? 'You' : message.fromName || message.from}
                </div>
                <div className="text-sm text-gray-400">{message.from}</div>
              </div>
              <div className="text-right">
                <div className="text-sm text-gray-400">
                  {new Date(message.sentAt).toLocaleString()}
                </div>
                {message.direction === 'sent' && (
                  <span className="text-xs text-blue-400">Sent</span>
                )}
                {message.direction === 'received' && (
                  <span className="text-xs text-green-400">Received</span>
                )}
              </div>
            </div>

            {/* Subject */}
            <div className="font-medium text-white mb-3">{message.subject}</div>

            {/* Body */}
            <div className="text-gray-300 whitespace-pre-wrap text-sm">
              {message.bodyText}
            </div>

            {/* Actions */}
            {message.extractedActions && message.extractedActions.length > 0 && (
              <div className="mt-4 pt-4 border-t border-zinc-600">
                <div className="text-sm font-semibold text-white mb-2">Actions Required:</div>
                <div className="space-y-2">
                  {message.extractedActions.map((action, idx) => (
                    <div key={idx} className="flex items-start gap-2">
                      <span className="text-yellow-400">⚠</span>
                      <div className="flex-1">
                        <div className="text-sm text-white">{action.description}</div>
                        {action.url && (
                          <a
                            href={action.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-sm text-blue-400 hover:underline"
                          >
                            {action.url}
                          </a>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        ))}
      </div>

      {thread.messages.length === 0 && (
        <div className="bg-[#4a4a4a] rounded-lg p-12 border border-zinc-600 text-center">
          <span className="text-6xl mb-4 block">📭</span>
          <h2 className="text-2xl font-bold text-white mb-2">No Messages Yet</h2>
          <p className="text-gray-300">
            Messages will appear here once the broker responds to your removal request
          </p>
        </div>
      )}
    </div>
  );
}
