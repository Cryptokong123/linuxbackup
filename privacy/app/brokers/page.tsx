import { prisma } from '@/lib/prisma';
import Link from 'next/link';
import BrokerFilters from './BrokerFilters';

export default async function BrokersPage() {
  const brokers = await prisma.dataBroker.findMany({
    orderBy: { name: 'asc' },
  });

  const stats = {
    total: brokers.length,
    us: brokers.filter(b => b.region === 'US').length,
    gdpr: brokers.filter(b => b.region === 'EU' || b.region === 'UK').length,
    withEmail: brokers.filter(b => b.contactEmail).length,
    withUrl: brokers.filter(b => b.removalUrl).length,
  };

  const brokersByRegion = {
    US: brokers.filter(b => b.region === 'US'),
    GDPR: brokers.filter(b => b.region === 'EU' || b.region === 'UK'),
  };

  return (
    <div className="min-h-screen bg-[#404040]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-white mb-4">
            Data Broker Database
          </h1>
          <p className="text-xl text-gray-300">
            {stats.total} data brokers tracked across US, UK, and EU
          </p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-8">
          {[
            { label: 'Total Brokers', value: stats.total, color: 'text-white' },
            { label: 'US Brokers (CCPA)', value: stats.us, color: 'text-blue-600' },
            { label: 'EU/UK Brokers (GDPR)', value: stats.gdpr, color: 'text-green-600' },
          ].map((stat, i) => (
            <div key={i} className="rounded-lg p-6 border border-zinc-600">
              <div className={`text-3xl font-bold mb-1 ${stat.color}`}>{stat.value}</div>
              <div className="text-gray-300 text-sm">{stat.label}</div>
            </div>
          ))}
        </div>

        {/* Coverage Stats */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
          <div className="bg-green-600/20 rounded-lg p-6 border border-green-600/50">
            <div className="flex items-center gap-2 mb-2">
              <svg className="w-6 h-6 text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
              </svg>
              <div className="text-2xl font-bold text-green-400">{stats.withEmail} ({Math.round(stats.withEmail / stats.total * 100)}%)</div>
            </div>
            <div className="text-gray-300">Have Email Addresses (100% Automated)</div>
          </div>
          <div className="bg-blue-600/20 rounded-lg p-6 border border-blue-600/50">
            <div className="flex items-center gap-2 mb-2">
              <svg className="w-6 h-6 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
              </svg>
              <div className="text-2xl font-bold text-blue-400">{stats.withUrl} ({Math.round(stats.withUrl / stats.total * 100)}%)</div>
            </div>
            <div className="text-gray-300">Have Opt-Out URLs (Manual Option)</div>
          </div>
        </div>

        {/* Filter Component */}
        <BrokerFilters brokers={brokers} />



        {/* CTA */}
        <div className="mt-16 bg-gradient-to-r from-blue-600 to-blue-700 rounded-lg p-12 text-center shadow-xl">
          <h2 className="text-3xl font-bold text-white mb-4">
            Ready to Remove Your Data?
          </h2>
          <p className="text-blue-100 mb-8 max-w-2xl mx-auto">
            Create a privacy profile and start sending automated removal requests to all these brokers
          </p>
          <Link
            href="/profile/create"
            className="inline-block px-8 py-3 bg-white text-blue-600 font-medium rounded-lg hover:bg-blue-50 transition-colors shadow-lg"
          >
            Create Privacy Profile
          </Link>
        </div>
      </div>
    </div>
  );
}
