import { auth } from '@clerk/nextjs/server';
import { redirect } from 'next/navigation';
import Link from 'next/link';

export default async function CreateProfilePage() {
  const { userId } = await auth();
  
  if (!userId) {
    redirect('/sign-in');
  }

  return (
    <div className="min-h-screen bg-[#404040]">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Header */}
        <div className="mb-8">
          <Link href="/dashboard" className="text-blue-600 hover:text-blue-700 mb-4 inline-block">
            ← Back to Dashboard
          </Link>
          <h1 className="text-4xl font-bold text-white mb-4">
            Create Privacy Profile
          </h1>
          <p className="text-xl text-gray-300">
            Add your information to start removing your data from brokers. All data is encrypted with AES-256.
          </p>
        </div>

        {/* Form */}
        <form className="space-y-8">
          {/* Basic Information */}
          <div className="rounded-lg p-8">
            <h2 className="text-2xl font-bold text-white mb-6">Basic Information</h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  First Name *
                </label>
                <input
                  type="text"
                  required
                  className="w-full px-4 py-2 border border-zinc-600 rounded-lg bg-zinc-700 text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="John"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Last Name *
                </label>
                <input
                  type="text"
                  required
                  className="w-full px-4 py-2 border border-zinc-600 rounded-lg bg-zinc-700 text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Doe"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Middle Name
                </label>
                <input
                  type="text"
                  className="w-full px-4 py-2 border border-zinc-600 rounded-lg bg-zinc-700 text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Optional"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Date of Birth *
                </label>
                <input
                  type="date"
                  required
                  className="w-full px-4 py-2 border border-zinc-600 rounded-lg bg-zinc-700 text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Email Address *
                </label>
                <input
                  type="email"
                  required
                  className="w-full px-4 py-2 border border-zinc-600 rounded-lg bg-zinc-700 text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="john@example.com"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Phone Number
                </label>
                <input
                  type="tel"
                  className="w-full px-4 py-2 border border-zinc-600 rounded-lg bg-zinc-700 text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="+1 (555) 123-4567"
                />
              </div>
            </div>
          </div>

          {/* Current Address */}
          <div className="rounded-lg p-8">
            <h2 className="text-2xl font-bold text-white mb-6">Current Address</h2>
            
            <div className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Street Address *
                </label>
                <input
                  type="text"
                  required
                  className="w-full px-4 py-2 border border-zinc-600 rounded-lg bg-zinc-700 text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="123 Main Street"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    City *
                  </label>
                  <input
                    type="text"
                    required
                    className="w-full px-4 py-2 border border-zinc-600 rounded-lg bg-zinc-700 text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="New York"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    State/Province *
                  </label>
                  <input
                    type="text"
                    required
                    className="w-full px-4 py-2 border border-zinc-600 rounded-lg bg-zinc-700 text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="NY"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    ZIP/Postal Code *
                  </label>
                  <input
                    type="text"
                    required
                    className="w-full px-4 py-2 border border-zinc-600 rounded-lg bg-zinc-700 text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="10001"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Country *
                </label>
                <select
                  required
                  className="w-full px-4 py-2 border border-zinc-600 rounded-lg bg-zinc-700 text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="">Select country</option>
                  <option value="US">United States</option>
                  <option value="UK">United Kingdom</option>
                  <option value="DE">Germany</option>
                  <option value="FR">France</option>
                  <option value="ES">Spain</option>
                  <option value="IT">Italy</option>
                  <option value="NL">Netherlands</option>
                  <option value="BE">Belgium</option>
                  <option value="SE">Sweden</option>
                  <option value="other">Other</option>
                </select>
              </div>
            </div>
          </div>

          {/* Privacy Notice */}
          <div className="bg-[#4a4a4a] rounded-lg p-6 border border-zinc-600">
            <div className="flex gap-4">
              <span className="text-2xl">🔒</span>
              <div>
                <h3 className="text-lg font-bold text-white mb-2">Your Data is Encrypted</h3>
                <p className="text-gray-300 text-sm">
                  All personal information is encrypted using AES-256-GCM encryption before being stored. 
                  We never share your data with third parties except when sending removal requests on your behalf.
                </p>
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-4">
            <Link
              href="/dashboard"
              className="px-8 py-3 bg-zinc-700 text-white font-medium rounded-lg hover:bg-zinc-600 transition-colors"
            >
              Cancel
            </Link>
            <button
              type="submit"
              className="flex-1 px-8 py-3 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 transition-colors"
            >
              Continue to Next Step →
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
