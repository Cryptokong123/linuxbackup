import Link from "next/link";
import { SignUpButton } from '@clerk/nextjs';
import { auth } from '@clerk/nextjs/server';
import { redirect } from 'next/navigation';

export default async function Home() {
  // Check if user is signed in
  const { userId } = await auth();
  
  // If signed in, redirect to dashboard
  if (userId) {
    redirect('/dashboard');
  }

  return (
    <div className="min-h-screen bg-[#404040]">
      {/* Hero Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-20 pb-16">
        <div className="text-center">
          <h1 className="text-5xl font-bold text-white mb-6">
            Reclaim Your Digital Privacy
          </h1>
          <p className="text-xl text-gray-300 mb-8 max-w-3xl mx-auto">
            Automated data broker removal service. Remove your personal information from 1,210+ data brokers across the US, UK, and EU.
          </p>
          <div className="flex gap-4 justify-center">
            <SignUpButton mode="modal">
              <button className="px-8 py-3 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 transition-colors">
                Get Started Free
              </button>
            </SignUpButton>
            <Link
              href="/brokers"
              className="px-8 py-3 bg-zinc-700 text-white font-medium rounded-lg border border-zinc-600 hover:bg-zinc-600 transition-colors"
            >
              View Brokers
            </Link>
          </div>
        </div>
      </div>

      {/* Stats Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="rounded-lg p-8 text-center">
            <div className="text-4xl font-bold text-blue-500 mb-2">1,210</div>
            <div className="text-gray-300">Data Brokers Tracked</div>
          </div>
          <div className="rounded-lg p-8 text-center">
            <div className="text-4xl font-bold text-green-500 mb-2">100%</div>
            <div className="text-gray-300">Email Coverage</div>
          </div>
          <div className="rounded-lg p-8 text-center">
            <div className="text-4xl font-bold text-purple-500 mb-2">20+</div>
            <div className="text-gray-300">Countries Covered</div>
          </div>
        </div>
      </div>

      {/* Competitive Comparison Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <h2 className="text-3xl font-bold text-center text-white mb-4">
          Why Choose Us Over Competitors?
        </h2>
        <p className="text-center text-gray-300 mb-12 max-w-2xl mx-auto">
          We offer more coverage, better pricing, and complete transparency compared to leading privacy services
        </p>
        
        <div className="overflow-x-auto">
          <table className="w-full border-collapse">
            <thead>
              <tr className="border-b-2 border-zinc-600">
                <th className="text-left py-4 px-4 font-semibold text-white">Feature</th>
                <th className="text-center py-4 px-4 font-semibold text-blue-400">Privacy Remover<br/><span className="text-sm font-normal text-gray-400">$9.99/mo</span></th>
                <th className="text-center py-4 px-4 font-semibold text-gray-300">DeleteMe<br/><span className="text-sm font-normal text-gray-400">$10.75/mo</span></th>
                <th className="text-center py-4 px-4 font-semibold text-gray-300">Incogni<br/><span className="text-sm font-normal text-gray-400">$7.99/mo</span></th>
                <th className="text-center py-4 px-4 font-semibold text-gray-300">Optery<br/><span className="text-sm font-normal text-gray-400">$20.83/mo</span></th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b border-zinc-700">
                <td className="py-4 px-4 text-white font-medium">Data Brokers Covered</td>
                <td className="py-4 px-4 text-center text-blue-400 font-bold">1,210+</td>
                <td className="py-4 px-4 text-center text-gray-400">~130</td>
                <td className="py-4 px-4 text-center text-gray-400">~420</td>
                <td className="py-4 px-4 text-center text-gray-400">~600</td>
              </tr>
              <tr className="border-b border-zinc-700">
                <td className="py-4 px-4 text-white font-medium">100% Automated Removal</td>
                <td className="py-4 px-4 text-center text-green-500 font-bold">✓</td>
                <td className="py-4 px-4 text-center text-gray-400">Partial</td>
                <td className="py-4 px-4 text-center text-green-500">✓</td>
                <td className="py-4 px-4 text-center text-gray-400">Partial</td>
              </tr>
              <tr className="border-b border-zinc-700">
                <td className="py-4 px-4 text-white font-medium">Email Coverage</td>
                <td className="py-4 px-4 text-center text-blue-400 font-bold">100%</td>
                <td className="py-4 px-4 text-center text-gray-400">~75%</td>
                <td className="py-4 px-4 text-center text-gray-400">~85%</td>
                <td className="py-4 px-4 text-center text-gray-400">~80%</td>
              </tr>
              <tr className="border-b border-zinc-700">
                <td className="py-4 px-4 text-white font-medium">Opt-Out URLs Provided</td>
                <td className="py-4 px-4 text-center text-green-500 font-bold">✓</td>
                <td className="py-4 px-4 text-center text-red-500">✗</td>
                <td className="py-4 px-4 text-center text-red-500">✗</td>
                <td className="py-4 px-4 text-center text-gray-400">Limited</td>
              </tr>
              <tr className="border-b border-zinc-700">
                <td className="py-4 px-4 text-white font-medium">EU/UK Coverage (GDPR)</td>
                <td className="py-4 px-4 text-center text-blue-400 font-bold">417 brokers<br/><span className="text-xs text-gray-500">20+ countries</span></td>
                <td className="py-4 px-4 text-center text-red-500">US Only</td>
                <td className="py-4 px-4 text-center text-gray-400">Limited</td>
                <td className="py-4 px-4 text-center text-gray-400">Limited</td>
              </tr>
              <tr className="border-b border-zinc-700">
                <td className="py-4 px-4 text-white font-medium">We Don't Sell Your Data</td>
                <td className="py-4 px-4 text-center text-green-500 font-bold">✓</td>
                <td className="py-4 px-4 text-center text-green-500">✓</td>
                <td className="py-4 px-4 text-center text-green-500">✓</td>
                <td className="py-4 px-4 text-center text-green-500">✓</td>
              </tr>
              <tr className="border-b border-zinc-700">
                <td className="py-4 px-4 text-white font-medium">AES-256 Encryption</td>
                <td className="py-4 px-4 text-center text-green-500 font-bold">✓</td>
                <td className="py-4 px-4 text-center text-green-500">✓</td>
                <td className="py-4 px-4 text-center text-green-500">✓</td>
                <td className="py-4 px-4 text-center text-green-500">✓</td>
              </tr>
              <tr className="border-b border-zinc-700">
                <td className="py-4 px-4 text-white font-medium">Open Source Templates</td>
                <td className="py-4 px-4 text-center text-green-500 font-bold">✓</td>
                <td className="py-4 px-4 text-center text-red-500">✗</td>
                <td className="py-4 px-4 text-center text-red-500">✗</td>
                <td className="py-4 px-4 text-center text-red-500">✗</td>
              </tr>
              <tr>
                <td className="py-4 px-4 text-white font-medium">Cost per Broker</td>
                <td className="py-4 px-4 text-center text-blue-400 font-bold">$0.008</td>
                <td className="py-4 px-4 text-center text-gray-400">$0.99</td>
                <td className="py-4 px-4 text-center text-gray-400">$0.23</td>
                <td className="py-4 px-4 text-center text-gray-400">$0.42</td>
              </tr>
            </tbody>
          </table>
        </div>

        <div className="mt-8 text-center">
          <p className="text-sm text-gray-400 mb-4">
            Pricing and coverage data sourced from publicly available information and independent reviews (January 2026). Company names used for factual comparison purposes under fair use doctrine.
          </p>
          <SignUpButton mode="modal">
            <button className="inline-block px-8 py-3 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 transition-colors">
              Start Protecting Your Privacy
            </button>
          </SignUpButton>
        </div>
      </div>

      {/* Features Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <h2 className="text-3xl font-bold text-center text-white mb-12">
          How It Works
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="text-center">
            <div className="w-16 h-16 bg-[#4a4a4a] rounded-full flex items-center justify-center mx-auto mb-4 border border-zinc-600">
              <span className="text-2xl font-bold text-blue-400">1</span>
            </div>
            <h3 className="text-xl font-semibold mb-2 text-white">Create Profile</h3>
            <p className="text-gray-300">
              Add your information securely with AES-256 encryption
            </p>
          </div>
          <div className="text-center">
            <div className="w-16 h-16 bg-[#4a4a4a] rounded-full flex items-center justify-center mx-auto mb-4 border border-zinc-600">
              <span className="text-2xl font-bold text-green-400">2</span>
            </div>
            <h3 className="text-xl font-semibold mb-2 text-white">Select Brokers</h3>
            <p className="text-gray-300">
              Choose from 1,210+ data brokers across US, UK, and EU
            </p>
          </div>
          <div className="text-center">
            <div className="w-16 h-16 bg-[#4a4a4a] rounded-full flex items-center justify-center mx-auto mb-4 border border-zinc-600">
              <span className="text-2xl font-bold text-purple-400">3</span>
            </div>
            <h3 className="text-xl font-semibold mb-2 text-white">Automated Removal</h3>
            <p className="text-gray-300">
              We send GDPR/CCPA compliant removal requests automatically
            </p>
          </div>
        </div>
      </div>

      {/* Regional Coverage */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <h2 className="text-3xl font-bold text-center text-white mb-12">
          Global Coverage
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto">
          <div className="rounded-lg p-6">
            <h3 className="text-xl font-semibold mb-2 text-white">United States</h3>
            <div className="text-3xl font-bold text-blue-500 mb-2">793</div>
            <p className="text-gray-300 mb-3">CCPA/CPRA compliant removal requests</p>
            <p className="text-sm text-gray-400">
              Comprehensive coverage of US data brokers, people search sites, and marketing databases
            </p>
          </div>
          <div className="rounded-lg p-6">
            <h3 className="text-xl font-semibold mb-2 text-white">Europe (EU & UK)</h3>
            <div className="text-3xl font-bold text-green-500 mb-2">417</div>
            <p className="text-gray-300 mb-3">GDPR Article 17 "Right to Erasure"</p>
            <div className="text-sm text-gray-400">
              <p className="font-medium mb-1">Countries covered:</p>
              <p>🇬🇧 UK • 🇩🇪 Germany • 🇫🇷 France • 🇪🇸 Spain • 🇮🇹 Italy • 🇳🇱 Netherlands • 🇸🇪 Sweden • 🇧🇪 Belgium • 🇵🇱 Poland • 🇮🇪 Ireland • 🇵🇹 Portugal • 🇦🇹 Austria • 🇨🇭 Switzerland • 🇩🇰 Denmark • 🇳🇴 Norway • 🇫🇮 Finland • 🇨🇿 Czechia • 🇬🇷 Greece • 🇷🇴 Romania • 🇭🇺 Hungary • 🇱🇺 Luxembourg</p>
            </div>
          </div>
        </div>
      </div>

      {/* Why Trust Us Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <h2 className="text-3xl font-bold text-center text-white mb-12">
          Our Privacy Commitment
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          <div className="text-center">
            <div className="w-16 h-16 bg-[#4a4a4a] rounded-full flex items-center justify-center mx-auto mb-4 border border-zinc-600">
              <svg className="w-8 h-8 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
              </svg>
            </div>
            <h3 className="text-lg font-semibold mb-2 text-white">Zero Data Selling</h3>
            <p className="text-gray-300 text-sm">
              We never sell, share, or monetize your personal information. Period.
            </p>
          </div>
          <div className="text-center">
            <div className="w-16 h-16 bg-[#4a4a4a] rounded-full flex items-center justify-center mx-auto mb-4 border border-zinc-600">
              <svg className="w-8 h-8 text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
              </svg>
            </div>
            <h3 className="text-lg font-semibold mb-2 text-white">Military-Grade Encryption</h3>
            <p className="text-gray-300 text-sm">
              AES-256-GCM encryption protects your data at rest and in transit
            </p>
          </div>
          <div className="text-center">
            <div className="w-16 h-16 bg-[#4a4a4a] rounded-full flex items-center justify-center mx-auto mb-4 border border-zinc-600">
              <svg className="w-8 h-8 text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" />
              </svg>
            </div>
            <h3 className="text-lg font-semibold mb-2 text-white">Open Source Templates</h3>
            <p className="text-gray-300 text-sm">
              Built on Eraser's MIT-licensed templates - transparent and auditable
            </p>
          </div>
          <div className="text-center">
            <div className="w-16 h-16 bg-[#4a4a4a] rounded-full flex items-center justify-center mx-auto mb-4 border border-zinc-600">
              <svg className="w-8 h-8 text-orange-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
            </div>
            <h3 className="text-lg font-semibold mb-2 text-white">Minimal Data Collection</h3>
            <p className="text-gray-300 text-sm">
              We only store what's necessary for removal requests - nothing more
            </p>
          </div>
        </div>
      </div>

      {/* CTA Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="bg-gradient-to-r from-blue-600 to-blue-700 rounded-2xl p-12 text-center text-white shadow-xl">
          <h2 className="text-3xl font-bold mb-4">
            Ready to Reclaim Your Privacy?
          </h2>
          <p className="text-xl mb-8 text-blue-100">
            Join thousands protecting their personal information
          </p>
          <SignUpButton mode="modal">
            <button className="inline-block px-8 py-3 bg-white text-blue-600 font-medium rounded-lg hover:bg-blue-50 transition-colors shadow-lg">
              Get Started Free
            </button>
          </SignUpButton>
        </div>
      </div>

      {/* Footer */}
      <footer className="border-t border-zinc-700 mt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center text-gray-400">
            <p>© 2026 Privacy Remover. Built with Next.js and Clerk.</p>
            <p className="mt-2 text-sm">
              Data broker information sourced from{" "}
              <a href="https://github.com/digisamroc/eraser" className="text-blue-400 hover:underline">
                Eraser Project
              </a>{" "}
              (MIT License)
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
