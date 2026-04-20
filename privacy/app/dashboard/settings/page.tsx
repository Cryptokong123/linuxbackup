import { auth } from '@clerk/nextjs/server';
import { redirect } from 'next/navigation';
import { EmailConnectionManager } from '@/components/settings/EmailConnectionManager';

export default async function SettingsPage() {
  const { userId } = await auth();
  
  if (!userId) {
    redirect('/sign-in');
  }

  return (
    <div className="min-h-screen bg-[#404040] p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-white mb-2">Account Settings</h1>
          <p className="text-gray-300">Manage your email connections and preferences</p>
        </div>
        
        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Email Connections - Takes 2/3 width */}
          <div className="lg:col-span-2">
            <EmailConnectionManager />
          </div>
          
          {/* Account Info - Takes 1/3 width */}
          <div className="space-y-6">
            {/* Account Settings */}
            <div className="bg-zinc-800/20 rounded-xl p-6 border border-zinc-700/20">
              <h3 className="text-lg font-semibold text-white mb-4">Notifications</h3>
              <div className="space-y-3">
                <label className="flex items-center gap-3">
                  <input 
                    type="checkbox" 
                    className="w-4 h-4 rounded bg-zinc-700/50 border-zinc-600/50 text-blue-600 focus:ring-blue-500 focus:ring-2" 
                    defaultChecked 
                  />
                  <span className="text-sm text-gray-300">Removal confirmations</span>
                </label>
                <label className="flex items-center gap-3">
                  <input 
                    type="checkbox" 
                    className="w-4 h-4 rounded bg-zinc-700/50 border-zinc-600/50 text-blue-600 focus:ring-blue-500 focus:ring-2" 
                    defaultChecked 
                  />
                  <span className="text-sm text-gray-300">Actions required</span>
                </label>
                <label className="flex items-center gap-3">
                  <input 
                    type="checkbox" 
                    className="w-4 h-4 rounded bg-zinc-700/50 border-zinc-600/50 text-blue-600 focus:ring-blue-500 focus:ring-2" 
                    defaultChecked 
                  />
                  <span className="text-sm text-gray-300">Weekly digest</span>
                </label>
              </div>
            </div>
            
            {/* Subscription */}
            <div className="bg-zinc-800/20 rounded-xl p-6 border border-zinc-700/20">
              <h3 className="text-lg font-semibold text-white mb-4">Subscription</h3>
              <div className="flex items-center justify-between mb-4">
                <div>
                  <div className="text-sm font-medium text-white">Free Plan</div>
                  <div className="text-xs text-gray-400">Limited to 10 removal requests</div>
                </div>
                <div className="w-2 h-2 rounded-full bg-green-500"></div>
              </div>
              <a
                href="/pricing"
                className="block w-full px-4 py-2 bg-blue-600 text-white text-center text-sm font-medium rounded-lg hover:bg-blue-700 transition-colors"
              >
                Upgrade Plan
              </a>
            </div>
            
            {/* Danger Zone */}
            <div className="bg-red-600/10 rounded-xl p-6 border border-red-600/20">
              <h3 className="text-lg font-semibold text-white mb-4">Danger Zone</h3>
              <div>
                <div className="text-sm font-medium text-white mb-2">Delete Account</div>
                <p className="text-xs text-gray-400 mb-4">
                  Permanently delete your account and all data. This cannot be undone.
                </p>
                <button className="px-3 py-2 bg-red-600/20 text-red-400 text-xs font-medium rounded-lg hover:bg-red-600/30 transition-colors border border-red-600/30">
                  Delete Account
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
