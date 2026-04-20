'use client';

import { useState, useEffect } from 'react';

export function EmailTestForm() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [connectionStatus, setConnectionStatus] = useState<{ connected: boolean; configured: boolean } | null>(null);

  useEffect(() => {
    checkConnection();
  }, []);

  const checkConnection = async () => {
    try {
      const response = await fetch('/api/email/test');
      const data = await response.json();
      setConnectionStatus(data);
    } catch (error) {
      console.error('Failed to check connection:', error);
    }
  };

  const handleTest = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage(null);

    try {
      const response = await fetch('/api/email/test', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });

      const data = await response.json();

      if (response.ok) {
        setMessage({ type: 'success', text: data.message });
        setEmail('');
      } else {
        setMessage({ type: 'error', text: data.error || 'Failed to send test email' });
      }
    } catch (error) {
      setMessage({ type: 'error', text: 'Failed to send test email' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-4">
      {/* Connection Status */}
      {connectionStatus && (
        <div className={`p-4 rounded-lg border ${
          connectionStatus.connected
            ? 'bg-green-600/20 border-green-600/50'
            : connectionStatus.configured
            ? 'bg-yellow-600/20 border-yellow-600/50'
            : 'bg-red-600/20 border-red-600/50'
        }`}>
          <div className="flex items-center gap-2">
            {connectionStatus.connected ? (
              <>
                <span className="text-green-400">✓</span>
                <span className="text-sm text-green-300">SMTP connection verified</span>
              </>
            ) : connectionStatus.configured ? (
              <>
                <span className="text-yellow-400">⚠</span>
                <span className="text-sm text-yellow-300">SMTP configured but connection failed</span>
              </>
            ) : (
              <>
                <span className="text-red-400">✗</span>
                <span className="text-sm text-red-300">SMTP not configured</span>
              </>
            )}
          </div>
        </div>
      )}

      {/* Test Form */}
      <form onSubmit={handleTest} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2">
            Test Email Address
          </label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="your-email@example.com"
            className="w-full px-4 py-2 bg-zinc-700 border border-zinc-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-600"
            required
          />
          <p className="text-xs text-gray-400 mt-1">
            We'll send a test email to this address to verify your SMTP configuration
          </p>
        </div>

        <button
          type="submit"
          disabled={loading || !email}
          className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {loading ? 'Sending...' : 'Send Test Email'}
        </button>
      </form>

      {/* Message */}
      {message && (
        <div className={`p-4 rounded-lg border ${
          message.type === 'success'
            ? 'bg-green-600/20 border-green-600/50 text-green-300'
            : 'bg-red-600/20 border-red-600/50 text-red-300'
        }`}>
          {message.text}
        </div>
      )}

      {/* Setup Instructions */}
      {connectionStatus && !connectionStatus.configured && (
        <div className="bg-blue-600/20 border border-blue-600/50 rounded-lg p-4">
          <h3 className="text-sm font-semibold text-white mb-2">Setup Instructions</h3>
          <div className="text-sm text-blue-200 space-y-2">
            <p>Add these environment variables to your .env file:</p>
            <pre className="bg-black/30 p-3 rounded text-xs overflow-x-auto">
{`SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASSWORD=your-app-password
SMTP_FROM_EMAIL=removals@yourdomain.com
SMTP_FROM_NAME=Redactr`}
            </pre>
            <p className="text-xs">
              For Gmail, create an App Password at: <a href="https://myaccount.google.com/apppasswords" target="_blank" rel="noopener noreferrer" className="underline">myaccount.google.com/apppasswords</a>
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
