'use client';

import { useState, useMemo } from 'react';
import type { DataBroker } from '@prisma/client';

interface BrokerFiltersProps {
  brokers: DataBroker[];
}

export default function BrokerFilters({ brokers }: BrokerFiltersProps) {
  const [regionFilter, setRegionFilter] = useState<'ALL' | 'US' | 'GDPR'>('ALL');
  const [categoryFilter, setCategoryFilter] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [hasEmail, setHasEmail] = useState(false);
  const [hasUrl, setHasUrl] = useState(false);

  // Get unique categories
  const categories = useMemo(() => {
    const cats = new Set(brokers.map(b => b.category));
    return Array.from(cats).sort();
  }, [brokers]);

  // Filter brokers
  const filteredBrokers = useMemo(() => {
    return brokers.filter(broker => {
      // Region filter
      if (regionFilter === 'US' && broker.region !== 'US') return false;
      if (regionFilter === 'GDPR' && broker.region !== 'EU' && broker.region !== 'UK') return false;

      // Category filter
      if (categoryFilter !== 'ALL' && broker.category !== categoryFilter) return false;

      // Search filter
      if (searchQuery && !broker.name.toLowerCase().includes(searchQuery.toLowerCase())) return false;

      // Email filter
      if (hasEmail && !broker.contactEmail) return false;

      // URL filter
      if (hasUrl && !broker.removalUrl) return false;

      return true;
    });
  }, [brokers, regionFilter, categoryFilter, searchQuery, hasEmail, hasUrl]);

  // Group by region and category
  const groupedBrokers = useMemo(() => {
    const groups: Record<string, Record<string, DataBroker[]>> = {
      US: {},
      GDPR: {},
    };

    filteredBrokers.forEach(broker => {
      const region = broker.region === 'US' ? 'US' : 'GDPR';
      if (!groups[region][broker.category]) {
        groups[region][broker.category] = [];
      }
      groups[region][broker.category].push(broker);
    });

    return groups;
  }, [filteredBrokers]);

  return (
    <div className="space-y-8">
      {/* Filters */}
      <div className="rounded-lg p-6">
        <h2 className="text-lg font-semibold text-white mb-4">Filter Brokers</h2>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {/* Region Filter */}
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Region
            </label>
            <select
              value={regionFilter}
              onChange={(e) => setRegionFilter(e.target.value as 'ALL' | 'US' | 'GDPR')}
              className="w-full px-3 py-2 bg-zinc-700 border border-zinc-600 rounded-lg text-white"
            >
              <option value="ALL">All Regions</option>
              <option value="US">US (CCPA)</option>
              <option value="GDPR">EU/UK (GDPR)</option>
            </select>
          </div>

          {/* Category Filter */}
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Category
            </label>
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="w-full px-3 py-2 bg-zinc-700 border border-zinc-600 rounded-lg text-white"
            >
              <option value="ALL">All Categories</option>
              {categories.map(cat => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
          </div>

          {/* Search */}
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Search by Name
            </label>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search brokers..."
              className="w-full px-3 py-2 bg-zinc-700 border border-zinc-600 rounded-lg text-white placeholder-gray-400"
            />
          </div>
        </div>

        {/* Checkbox Filters */}
        <div className="flex gap-6 mt-4">
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={hasEmail}
              onChange={(e) => setHasEmail(e.target.checked)}
              className="w-4 h-4 text-blue-600 rounded"
            />
            <span className="text-sm text-gray-300">Has Email Address</span>
          </label>
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={hasUrl}
              onChange={(e) => setHasUrl(e.target.checked)}
              className="w-4 h-4 text-blue-600 rounded"
            />
            <span className="text-sm text-gray-300">Has Opt-Out URL</span>
          </label>
        </div>

        {/* Results Count */}
        <div className="mt-4 pt-4 border-t border-zinc-700">
          <p className="text-sm text-gray-300">
            Showing {filteredBrokers.length} of {brokers.length} brokers
          </p>
        </div>
      </div>

      {/* Broker Lists by Region */}
      {Object.entries(groupedBrokers).map(([region, categories]) => {
        const regionBrokers = Object.values(categories).flat();
        if (regionBrokers.length === 0) return null;

        return (
          <div key={region} className="rounded-lg p-6">
            <h2 className="text-2xl font-bold text-white mb-6">
              {region === 'US' ? 'United States (CCPA)' : 'EU/UK (GDPR)'} - {regionBrokers.length} Brokers
            </h2>

            {/* Categories */}
            {Object.entries(categories).sort(([a], [b]) => a.localeCompare(b)).map(([category, categoryBrokers]) => (
              <div key={category} className="mb-6 last:mb-0">
                <h3 className="text-lg font-semibold text-gray-200 mb-3 pb-2 border-b border-zinc-700">
                  {category} ({categoryBrokers.length})
                </h3>
                
                <ul className="space-y-2">
                  {categoryBrokers.sort((a, b) => a.name.localeCompare(b.name)).map(broker => {
                    // Extract base URL from removalUrl if available
                    let websiteUrl = '';
                    if (broker.removalUrl) {
                      try {
                        const url = new URL(broker.removalUrl);
                        websiteUrl = `${url.protocol}//${url.hostname}`;
                      } catch (e) {
                        // Invalid URL, skip
                      }
                    }

                    return (
                      <li key={broker.id} className="flex items-start gap-3 text-gray-300">
                        <span className="text-gray-600 mt-1">•</span>
                        <div className="flex-1">
                          <div className="flex items-center gap-2 flex-wrap">
                            {websiteUrl ? (
                              <a
                                href={websiteUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="font-medium hover:text-white transition-colors cursor-pointer"
                              >
                                {broker.name}
                              </a>
                            ) : (
                              <span className="font-medium">{broker.name}</span>
                            )}
                            {broker.contactEmail && (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-green-600/20 text-green-400 text-xs rounded">
                                <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                                </svg>
                                Email
                              </span>
                            )}
                            {broker.removalUrl && (
                              <a
                                href={broker.removalUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 px-2 py-0.5 bg-blue-600/20 text-blue-400 text-xs rounded hover:bg-blue-600/30 transition-colors"
                              >
                                <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
                                </svg>
                                Opt-Out
                              </a>
                            )}
                          </div>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
          </div>
        );
      })}

      {filteredBrokers.length === 0 && (
        <div className="rounded-lg p-12 text-center">
          <p className="text-gray-300">No brokers match your filters</p>
        </div>
      )}
    </div>
  );
}
