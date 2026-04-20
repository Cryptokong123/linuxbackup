"use client";

import Link from "next/link";
import { useStore } from "@/lib/store";

export default function AppPage() {
  const projects = useStore((state) => state.projects);
  const sites = useStore((state) => state.sites);
  const pages = useStore((state) => state.pages);
  
  const recentSites = sites.slice(0, 2);

  return (
    <div className="h-full overflow-y-auto bg-white">
      <div className="max-w-6xl mx-auto px-8 py-12">
        {/* Header */}
        <div className="mb-10">
          <h1 className="text-4xl font-bold text-gray-900 mb-8">
            Welcome back
          </h1>
          
          {/* Quick Actions */}
          <div className="flex gap-4">
            <Link
              href="/app/sites"
              className="flex flex-col items-center justify-center w-32 h-32 bg-white border-2 border-gray-200 rounded-xl hover:border-gray-300 hover:shadow-sm transition-all group"
            >
              <div className="w-12 h-12 bg-gray-900 rounded-full flex items-center justify-center mb-2">
                <svg className="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                </svg>
              </div>
              <span className="text-sm text-gray-700">Note</span>
            </Link>
            
            <Link
              href="/app/sites"
              className="flex flex-col items-center justify-center w-32 h-32 bg-white border-2 border-gray-200 rounded-xl hover:border-gray-300 hover:shadow-sm transition-all group"
            >
              <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-pink-500 rounded-full flex items-center justify-center mb-2">
                <span className="text-white text-xl">↻</span>
              </div>
              <span className="text-sm text-gray-700">Change requests</span>
            </Link>
            
            <Link
              href="/app/settings"
              className="flex flex-col items-center justify-center w-32 h-32 bg-white border-2 border-gray-200 rounded-xl hover:border-gray-300 hover:shadow-sm transition-all group"
            >
              <div className="w-12 h-12 bg-gradient-to-br from-purple-400 to-purple-600 rounded-full flex items-center justify-center mb-2">
                <span className="text-white text-xl">+</span>
              </div>
              <span className="text-sm text-gray-700">Invite</span>
            </Link>
          </div>
        </div>

        {/* Recents */}
        <div className="mb-10">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">
            Recents
          </h2>
          
          {recentSites.length === 0 ? (
            <div className="bg-gray-50 rounded-lg border border-gray-200 p-8 text-center">
              <p className="text-gray-600">No recent activity</p>
            </div>
          ) : (
            <div className="space-y-3">
              {recentSites.map((site) => {
                const sitePages = pages.filter(p => p.siteId === site.id);
                const slug = site.slug;
                return (
                  <Link
                    key={site.id}
                    href={`/app/sites/${slug}`}
                    className="flex items-start gap-4 p-4 bg-white border border-gray-200 rounded-lg hover:border-gray-300 hover:shadow-sm transition-all group"
                  >
                    <div className="w-10 h-10 bg-gray-100 rounded flex items-center justify-center flex-shrink-0">
                      <svg className="w-5 h-5 text-gray-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                      </svg>
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="font-medium text-gray-900 group-hover:text-blue-600 transition-colors">
                        {site.name}
                      </h3>
                      <p className="text-sm text-gray-500 mt-0.5">
                        {sitePages.length} page{sitePages.length !== 1 ? 's' : ''} • Last edited {new Date(site.updatedAt).toLocaleDateString()}
                      </p>
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </div>

        {/* Dive deeper */}
        <div className="mb-10">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">
            Dive deeper
          </h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Link
              href="/app/sites"
              className="flex items-start gap-4 p-5 bg-white border border-gray-200 rounded-lg hover:border-gray-300 hover:shadow-sm transition-all group"
            >
              <div className="w-10 h-10 bg-gray-100 rounded flex items-center justify-center flex-shrink-0">
                <svg className="w-5 h-5 text-gray-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                </svg>
              </div>
              <div className="flex-1">
                <h3 className="font-medium text-gray-900 mb-1">Webinars</h3>
                <p className="text-sm text-gray-600">
                  Watch our webinars to learn how to create engaging and interactive docs.
                </p>
                <span className="text-sm text-blue-600 mt-2 inline-block group-hover:underline">
                  Watch now →
                </span>
              </div>
            </Link>
            
            <Link
              href="/app/sites"
              className="flex items-start gap-4 p-5 bg-white border border-gray-200 rounded-lg hover:border-gray-300 hover:shadow-sm transition-all group"
            >
              <div className="w-10 h-10 bg-gray-100 rounded flex items-center justify-center flex-shrink-0">
                <svg className="w-5 h-5 text-gray-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                </svg>
              </div>
              <div className="flex-1">
                <h3 className="font-medium text-gray-900 mb-1">Read the docs</h3>
                <p className="text-sm text-gray-600">
                  Find guides, tutorials, and more to get the most out of DocKit.
                </p>
                <span className="text-sm text-blue-600 mt-2 inline-block group-hover:underline">
                  Documentation →
                </span>
              </div>
            </Link>
          </div>
        </div>

        {/* Extend with integrations */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-900">
              Extend with integrations
            </h2>
            <Link href="/app/settings" className="text-sm text-blue-600 hover:text-blue-700">
              View more →
            </Link>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <IntegrationCard
              name="Slack"
              icon="💬"
              bgColor="bg-purple-100"
            />
            <IntegrationCard
              name="GitHub Sync"
              icon={<svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24"><path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z"/></svg>}
              bgColor="bg-gray-100"
            />
            <IntegrationCard
              name="Google Analytics"
              icon="📊"
              bgColor="bg-orange-100"
            />
            <IntegrationCard
              name="Linear"
              icon="◆"
              bgColor="bg-gray-100"
            />
            <IntegrationCard
              name="Figma"
              icon="🎨"
              bgColor="bg-pink-100"
            />
            <IntegrationCard
              name="Auth0"
              icon="🔐"
              bgColor="bg-purple-100"
            />
          </div>
        </div>
      </div>
    </div>
  );
}

function IntegrationCard({ name, icon, bgColor }: { name: string; icon: React.ReactNode | string; bgColor: string }) {
  return (
    <div className="flex items-center gap-3 p-4 bg-white border border-gray-200 rounded-lg hover:border-gray-300 hover:shadow-sm transition-all cursor-pointer">
      <div className={`w-10 h-10 ${bgColor} rounded flex items-center justify-center flex-shrink-0`}>
        {typeof icon === 'string' ? (
          <span className="text-xl">{icon}</span>
        ) : (
          icon
        )}
      </div>
      <span className="font-medium text-gray-900">{name}</span>
    </div>
  );
}
