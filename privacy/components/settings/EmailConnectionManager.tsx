'use client';

import { useState, useEffect } from 'react';

interface EmailConnection {
  id: string;
  provider: 'GOOGLE' | 'MICROSOFT' | 'YAHOO' | 'IMAP_SMTP';
  email: string;
  isActive: boolean;
  lastSyncAt: string | null;
  createdAt: string;
}

export function EmailConnectionManager() {
  const [connections, setConnections] = useState<EmailConnection[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showIMAPForm, setShowIMAPForm] = useState(false);
  const [imapForm, setImapForm] = useState({
    email: '',
    password: '',
    imapHost: '',
    imapPort: 993,
    smtpHost: '',
    smtpPort: 587,
  });

  useEffect(() => {
    fetchConnections();
  }, []);

  const fetchConnections = async () => {
    try {
      const response = await fetch('/api/email/connections');
      if (response.ok) {
        const data = await response.json();
        setConnections(data.connections);
      }
    } catch (error) {
      console.error('Failed to fetch connections:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const connectGoogle = async () => {
    try {
      const response = await fetch('/api/auth/google');
      if (response.ok) {
        const data = await response.json();
        window.location.href = data.authUrl;
      }
    } catch (error) {
      console.error('Failed to initiate Google OAuth:', error);
    }
  };

  const connectMicrosoft = async () => {
    try {
      const response = await fetch('/api/auth/microsoft');
      if (response.ok) {
        const data = await response.json();
        window.location.href = data.authUrl;
      }
    } catch (error) {
      console.error('Failed to initiate Microsoft OAuth:', error);
    }
  };

  const connectIMAP = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      const response = await fetch('/api/email/connections', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type: 'imap', ...imapForm }),
      });

      if (response.ok) {
        setShowIMAPForm(false);
        setImapForm({
          email: '',
          password: '',
          imapHost: '',
          imapPort: 993,
          smtpHost: '',
          smtpPort: 587,
        });
        fetchConnections();
      }
    } catch (error) {
      console.error('Failed to connect IMAP:', error);
    }
  };

  const disconnectEmail = async (connectionId: string) => {
    try {
      const response = await fetch(`/api/email/connections/${connectionId}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        fetchConnections();
      }
    } catch (error) {
      console.error('Failed to disconnect email:', error);
    }
  };

  const getProviderIcon = (provider: string) => {
    switch (provider) {
      case 'GOOGLE':
        return (
          <svg className="w-5 h-5" viewBox="0 0 24 24">
            <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
            <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
            <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
            <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
          </svg>
        );
      case 'MICROSOFT':
        return (
          <svg className="w-5 h-5" viewBox="0 0 24 24">
            <path fill="#f25022" d="M1 1h10v10H1z"/>
            <path fill="#00a4ef" d="M13 1h10v10H13z"/>
            <path fill="#7fba00" d="M1 13h10v10H1z"/>
            <path fill="#ffb900" d="M13 13h10v10H13z"/>
          </svg>
        );
      case 'YAHOO':
        return (
          <svg className="w-5 h-5" viewBox="0 0 24 24" fill="#6001d2">
            <path d="M12 0C5.373 0 0 5.373 0 12s5.373 12 12 12 12-5.373 12-12S18.627 0 12 0zm5.568 8.16c-.169 1.858-.896 3.616-2.068 5.112-.38.486-.799.927-1.249 1.323-.199.175-.403.343-.613.502v2.729h-2.64V15.1c-.21-.159-.414-.327-.613-.502-.45-.396-.869-.837-1.249-1.323-1.172-1.496-1.899-3.254-2.068-5.112-.02-.221-.03-.445-.03-.672 0-3.037 2.463-5.5 5.5-5.5s5.5 2.463 5.5 5.5c0 .227-.01.451-.03.672z"/>
          </svg>
        );
      default:
        return (
          <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
          </svg>
        );
    }
  };

  const getProviderName = (provider: string) => {
    switch (provider) {
      case 'GOOGLE': return 'Gmail';
      case 'MICROSOFT': return 'Outlook';
      case 'YAHOO': return 'Yahoo Mail';
      case 'IMAP_SMTP': return 'IMAP/SMTP';
      default: return provider;
    }
  };

  const autoFillIMAPSettings = (email: string) => {
    const domain = email.split('@')[1]?.toLowerCase();
    
    const settings: Record<string, any> = {
      'gmail.com': {
        imapHost: 'imap.gmail.com',
        imapPort: 993,
        smtpHost: 'smtp.gmail.com',
        smtpPort: 587,
      },
      'outlook.com': {
        imapHost: 'outlook.office365.com',
        imapPort: 993,
        smtpHost: 'smtp-mail.outlook.com',
        smtpPort: 587,
      },
      'hotmail.com': {
        imapHost: 'outlook.office365.com',
        imapPort: 993,
        smtpHost: 'smtp-mail.outlook.com',
        smtpPort: 587,
      },
      'yahoo.com': {
        imapHost: 'imap.mail.yahoo.com',
        imapPort: 993,
        smtpHost: 'smtp.mail.yahoo.com',
        smtpPort: 587,
      },
    };

    if (settings[domain]) {
      setImapForm(prev => ({ ...prev, ...settings[domain] }));
    }
  };

  if (isLoading) {
    return (
      <div className="bg-zinc-800/20 rounded-xl p-6 border border-zinc-700/20">
        <div className="animate-pulse">
          <div className="h-4 bg-zinc-700 rounded w-1/3 mb-4"></div>
          <div className="space-y-3">
            <div className="h-12 bg-zinc-700 rounded"></div>
            <div className="h-12 bg-zinc-700 rounded"></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-zinc-800/20 rounded-xl p-6 border border-zinc-700/20">
      <div className="mb-6">
        <h3 className="text-lg font-semibold text-white mb-2">Email Connections</h3>
        <p className="text-sm text-gray-400">
          Connect your email account to send removal requests seamlessly from your own email address
        </p>
      </div>

      {/* Connected Accounts */}
      {connections.length > 0 && (
        <div className="mb-6">
          <h4 className="text-sm font-medium text-white mb-3">Connected Accounts</h4>
          <div className="space-y-3">
            {connections.map((connection) => (
              <div key={connection.id} className="flex items-center justify-between p-4 bg-zinc-700/20 rounded-lg border border-zinc-600/30">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-zinc-600/30 rounded-lg flex items-center justify-center">
                    {getProviderIcon(connection.provider)}
                  </div>
                  <div>
                    <div className="text-sm font-medium text-white">{connection.email}</div>
                    <div className="text-xs text-gray-400 flex items-center gap-2">
                      <span>{getProviderName(connection.provider)}</span>
                      {connection.lastSyncAt && (
                        <>
                          <span>•</span>
                          <span>Last sync: {new Date(connection.lastSyncAt).toLocaleDateString()}</span>
                        </>
                      )}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className={`w-2 h-2 rounded-full ${connection.isActive ? 'bg-green-500' : 'bg-red-500'}`} />
                  <button
                    onClick={() => disconnectEmail(connection.id)}
                    className="px-3 py-1 text-xs text-red-400 hover:text-red-300 hover:bg-red-600/10 rounded transition-colors"
                  >
                    Disconnect
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Connect New Account */}
      <div>
        <h4 className="text-sm font-medium text-white mb-4">Connect Email Account</h4>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
          <button
            onClick={connectGoogle}
            className="flex items-center gap-3 p-4 bg-zinc-700/20 hover:bg-zinc-700/40 rounded-lg border border-zinc-600/30 transition-colors group"
          >
            <div className="w-10 h-10 bg-white rounded-lg flex items-center justify-center">
              {getProviderIcon('GOOGLE')}
            </div>
            <div className="text-left">
              <div className="text-white font-medium">Connect Gmail</div>
              <div className="text-xs text-gray-400">Seamless integration via OAuth</div>
            </div>
          </button>
          
          <button
            onClick={connectMicrosoft}
            className="flex items-center gap-3 p-4 bg-zinc-700/20 hover:bg-zinc-700/40 rounded-lg border border-zinc-600/30 transition-colors group"
          >
            <div className="w-10 h-10 bg-white rounded-lg flex items-center justify-center">
              {getProviderIcon('MICROSOFT')}
            </div>
            <div className="text-left">
              <div className="text-white font-medium">Connect Outlook</div>
              <div className="text-xs text-gray-400">Seamless integration via OAuth</div>
            </div>
          </button>
        </div>

        <button
          onClick={() => setShowIMAPForm(!showIMAPForm)}
          className="w-full flex items-center justify-center gap-2 p-3 bg-zinc-700/20 hover:bg-zinc-700/40 rounded-lg border border-zinc-600/30 transition-colors text-gray-300"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
          </svg>
          Other Email Provider (IMAP/SMTP)
        </button>
      </div>

      {/* IMAP Form */}
      {showIMAPForm && (
        <form onSubmit={connectIMAP} className="mt-6 p-4 bg-zinc-700/20 rounded-lg border border-zinc-600/30">
          <h5 className="text-sm font-medium text-white mb-4">Manual Email Configuration</h5>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs text-gray-400 mb-2">Email Address</label>
              <input
                type="email"
                value={imapForm.email}
                onChange={(e) => {
                  setImapForm(prev => ({ ...prev, email: e.target.value }));
                  autoFillIMAPSettings(e.target.value);
                }}
                className="w-full px-3 py-2 bg-zinc-600/50 text-white rounded-lg border border-zinc-500/50 focus:border-blue-500 focus:outline-none text-sm"
                required
              />
            </div>
            
            <div>
              <label className="block text-xs text-gray-400 mb-2">App Password</label>
              <input
                type="password"
                value={imapForm.password}
                onChange={(e) => setImapForm(prev => ({ ...prev, password: e.target.value }))}
                className="w-full px-3 py-2 bg-zinc-600/50 text-white rounded-lg border border-zinc-500/50 focus:border-blue-500 focus:outline-none text-sm"
                required
              />
            </div>
            
            <div>
              <label className="block text-xs text-gray-400 mb-2">IMAP Host</label>
              <input
                type="text"
                value={imapForm.imapHost}
                onChange={(e) => setImapForm(prev => ({ ...prev, imapHost: e.target.value }))}
                className="w-full px-3 py-2 bg-zinc-600/50 text-white rounded-lg border border-zinc-500/50 focus:border-blue-500 focus:outline-none text-sm"
                required
              />
            </div>
            
            <div>
              <label className="block text-xs text-gray-400 mb-2">IMAP Port</label>
              <input
                type="number"
                value={imapForm.imapPort}
                onChange={(e) => setImapForm(prev => ({ ...prev, imapPort: parseInt(e.target.value) }))}
                className="w-full px-3 py-2 bg-zinc-600/50 text-white rounded-lg border border-zinc-500/50 focus:border-blue-500 focus:outline-none text-sm"
                required
              />
            </div>
            
            <div>
              <label className="block text-xs text-gray-400 mb-2">SMTP Host</label>
              <input
                type="text"
                value={imapForm.smtpHost}
                onChange={(e) => setImapForm(prev => ({ ...prev, smtpHost: e.target.value }))}
                className="w-full px-3 py-2 bg-zinc-600/50 text-white rounded-lg border border-zinc-500/50 focus:border-blue-500 focus:outline-none text-sm"
                required
              />
            </div>
            
            <div>
              <label className="block text-xs text-gray-400 mb-2">SMTP Port</label>
              <input
                type="number"
                value={imapForm.smtpPort}
                onChange={(e) => setImapForm(prev => ({ ...prev, smtpPort: parseInt(e.target.value) }))}
                className="w-full px-3 py-2 bg-zinc-600/50 text-white rounded-lg border border-zinc-500/50 focus:border-blue-500 focus:outline-none text-sm"
                required
              />
            </div>
          </div>
          
          <div className="flex gap-3 mt-6">
            <button
              type="submit"
              className="px-4 py-2 bg-blue-600 text-white text-sm rounded-lg hover:bg-blue-700 transition-colors"
            >
              Connect Account
            </button>
            <button
              type="button"
              onClick={() => setShowIMAPForm(false)}
              className="px-4 py-2 bg-zinc-600/50 text-white text-sm rounded-lg hover:bg-zinc-600/70 transition-colors"
            >
              Cancel
            </button>
          </div>
        </form>
      )}
    </div>
  );
}