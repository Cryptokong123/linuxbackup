'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';

interface Email {
  id: string;
  subject: string;
  fromAddress: string;
  fromName?: string;
  receivedAt: string;
  isRead: boolean;
  brokerName?: string;
  removalRecordId?: string;
  responseCategory?: string;
  preview: string;
  hasActions: boolean;
}

export function InboxView() {
  const [emails, setEmails] = useState<Email[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'unread'>('all');

  useEffect(() => {
    fetchEmails();
  }, [filter]);

  const fetchEmails = async () => {
    setLoading(true);
    try {
      const url = filter === 'unread' ? '/api/inbox?unread=true' : '/api/inbox';
      const response = await fetch(url);
      const data = await response.json();
      setEmails(data.emails || []);
    } catch (error) {
      console.error('Failed to fetch emails:', error);
    } finally {
      setLoading(false);
    }
  };

  const markAsRead = async (emailId: string) => {
    try {
      await fetch(`/api/inbox/${emailId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isRead: true }),
      });
      
      // Update local state
      setEmails(prev =>
        prev.map(email =>
          email.id === emailId ? { ...email, isRead: true } : email
        )
      );
    } catch (error) {
      console.error('Failed to mark as read:', error);
    }
  };

  const getCategoryBadge = (category?: string) => {
    const styles = {
      auto_removed: 'bg-green-600/20 text-green-400 border-green-600/50',
      no_data_found: 'bg-blue-600/20 text-blue-400 border-blue-600/50',
      confirmation_link: 'bg-yellow-600/20 text-yellow-400 border-yellow-600/50',
      requires_form: 'bg-yellow-600/20 text-yellow-400 border-yellow-600/50',
      requires_id: 'bg-red-600/20 text-red-400 border-red-600/50',
      rejected: 'bg-red-600/20 text-red-400 border-red-600/50',
      needs_action: 'bg-orange-600/20 text-orange-400 border-orange-600/50',
    };

    const labels = {
      auto_removed: 'Removed',
      no_data_found: 'No Data',
      confirmation_link: 'Confirm',
      requires_form: 'Form Required',
      requires_id: 'ID Required',
      rejected: 'Rejected',
      needs_action: 'Action Needed',
    };

    if (!category) return null;

    return (
      <span className={`px-2 py-1 text-xs font-medium rounded border ${styles[category as keyof typeof styles] || styles.needs_action}`}>
        {labels[category as keyof typeof labels] || category}
      </span>
    );
  };

  if (loading) {
    return (
      <div className="bg-[#4a4a4a] rounded-lg p-12 border border-zinc-600 text-center">
        <div className="text-gray-400">Loading inbox...</div>
      </div>
    );
  }

  if (emails.length === 0) {
    return (
      <div className="bg-[#4a4a4a] rounded-lg p-12 border border-zinc-600 text-center">
        <span className="text-6xl mb-4 block">📧</span>
        <h2 className="text-2xl font-bold text-white mb-2">No Emails Yet</h2>
        <p className="text-gray-300 mb-6">
          {filter === 'unread'
            ? 'No unread emails'
            : 'Broker responses will appear here once they reply to your removal requests'}
        </p>
      </div>
    );
  }

  return (
    <div>
      {/* Filters */}
      <div className="mb-6 flex gap-4">
        <button
          onClick={() => setFilter('all')}
          className={`px-4 py-2 rounded-lg transition-colors ${
            filter === 'all'
              ? 'bg-blue-600 text-white'
              : 'bg-[#4a4a4a] text-gray-300 hover:bg-[#525252]'
          }`}
        >
          All
        </button>
        <button
          onClick={() => setFilter('unread')}
          className={`px-4 py-2 rounded-lg transition-colors ${
            filter === 'unread'
              ? 'bg-blue-600 text-white'
              : 'bg-[#4a4a4a] text-gray-300 hover:bg-[#525252]'
          }`}
        >
          Unread
        </button>
      </div>

      {/* Email List */}
      <div className="bg-[#4a4a4a] rounded-lg border border-zinc-600 overflow-hidden">
        <div className="divide-y divide-zinc-600">
          {emails.map((email) => (
            <div
              key={email.id}
              className={`p-6 hover:bg-[#404040] transition-colors cursor-pointer ${
                !email.isRead ? 'bg-blue-600/5' : ''
              }`}
              onClick={() => {
                if (!email.isRead) {
                  markAsRead(email.id);
                }
                if (email.removalRecordId) {
                  window.location.href = `/dashboard/inbox/thread/${email.removalRecordId}`;
                }
              }}
            >
              <div className="flex items-start justify-between mb-2">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-1">
                    {!email.isRead && (
                      <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
                    )}
                    <span className="font-semibold text-white">
                      {email.brokerName || email.fromName || email.fromAddress}
                    </span>
                    {email.hasActions && (
                      <span className="text-xs text-yellow-400">⚠ Action Required</span>
                    )}
                  </div>
                  <div className="text-sm text-gray-400 mb-1">
                    {email.fromAddress}
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-sm text-gray-400 mb-2">
                    {new Date(email.receivedAt).toLocaleDateString()}
                  </div>
                  {getCategoryBadge(email.responseCategory)}
                </div>
              </div>
              
              <div className="text-white font-medium mb-2">{email.subject}</div>
              <div className="text-sm text-gray-400 line-clamp-2">{email.preview}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
