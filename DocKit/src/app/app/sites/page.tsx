"use client";

import { useState } from 'react';
import Link from "next/link";
import { useStore } from '@/lib/store';

export default function SitesPage() {
  const projects = useStore((state) => state.projects);
  const sites = useStore((state) => state.sites);
  const addSite = useStore((state) => state.addSite);
  const updateSite = useStore((state) => state.updateSite);
  const [isCreating, setIsCreating] = useState(false);
  const [newSiteName, setNewSiteName] = useState("");
  const [movingSiteId, setMovingSiteId] = useState<string | null>(null);

  const handleCreateSite = () => {
    if (newSiteName.trim()) {
      addSite({
        name: newSiteName.trim(),
        slug: newSiteName.toLowerCase().replace(/\s+/g, '-'),
        description: '',
        projectId: null, // New sites are standalone by default
        color: 'bg-blue-500',
      });
      setNewSiteName("");
      setIsCreating(false);
    }
  };

  const handleMoveSite = (siteId: string, newProjectId: string | null) => {
    updateSite(siteId, { projectId: newProjectId });
    setMovingSiteId(null);
  };

  const getProjectName = (projectId: string | null): string | null => {
    if (!projectId) return null;
    return projects.find(p => p.id === projectId)?.name || null;
  };

  return (
    <div className="h-full overflow-y-auto bg-white">
      <div className="max-w-6xl mx-auto px-8 py-12">
        {/* Header */}
        <div className="mb-10">
          <div className="flex items-center justify-between mb-2">
            <h1 className="text-4xl font-bold text-gray-900">
              Docs sites
            </h1>
            <button
              onClick={() => setIsCreating(true)}
              className="flex items-center gap-2 px-4 py-2 text-sm bg-blue-600 text-white hover:bg-blue-700 rounded-lg transition-colors"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
              New site
            </button>
          </div>
          <p className="text-gray-600">
            Create and manage your documentation sites
          </p>
        </div>

        {/* All Sites Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {isCreating && (
            <div className="bg-white border-2 border-blue-300 rounded-lg p-6">
              <input
                type="text"
                value={newSiteName}
                onChange={(e) => setNewSiteName(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    handleCreateSite();
                  } else if (e.key === 'Escape') {
                    setIsCreating(false);
                    setNewSiteName("");
                  }
                }}
                onBlur={() => {
                  if (!newSiteName.trim()) {
                    setIsCreating(false);
                  }
                }}
                placeholder="Site name..."
                className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                autoFocus
              />
            </div>
          )}
          
          {sites.map((site) => (
            <SiteCard 
              key={site.id} 
              site={site} 
              projects={projects}
              projectName={getProjectName(site.projectId)}
              onMove={handleMoveSite}
              isMoving={movingSiteId === site.id}
              setIsMoving={(isMoving) => setMovingSiteId(isMoving ? site.id : null)}
            />
          ))}

          {sites.length === 0 && !isCreating && (
            <div className="col-span-full bg-gray-50 rounded-lg border border-gray-200 p-12 text-center">
              <div className="text-5xl mb-4">📚</div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                No sites yet
              </h3>
              <p className="text-gray-600 mb-6">
                Create your first documentation site
              </p>
              <button
                onClick={() => setIsCreating(true)}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                Create site
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function SiteCard({ 
  site, 
  projects,
  projectName,
  onMove,
  isMoving,
  setIsMoving
}: { 
  site: any;
  projects: any[];
  projectName: string | null;
  onMove: (siteId: string, projectId: string | null) => void;
  isMoving: boolean;
  setIsMoving: (isMoving: boolean) => void;
}) {
  return (
    <div className="bg-white border border-gray-200 rounded-lg hover:border-blue-300 hover:shadow-md transition-all group relative">
      <div className={`h-2 ${site.color} rounded-t-lg`} />
      <div className="p-6">
        <div className="flex items-start justify-between mb-2">
          <Link href={`/app/sites/${site.slug}`} className="flex-1">
            <h3 className="font-semibold text-gray-900 group-hover:text-blue-600 transition-colors">
              {site.name}
            </h3>
          </Link>
          <button
            onClick={() => setIsMoving(!isMoving)}
            className="text-gray-400 hover:text-gray-600 p-1"
            title="Move site"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7h12M8 12h12m-12 5h12M4 7h.01M4 12h.01M4 17h.01" />
            </svg>
          </button>
        </div>
        
        {/* Project Badge */}
        {projectName && (
          <div className="mb-3">
            <span className="inline-flex items-center gap-1 px-2 py-1 bg-gray-100 text-gray-700 text-xs rounded-full">
              <span>📁</span>
              <span>{projectName}</span>
            </span>
          </div>
        )}
        
        {site.description && (
          <p className="text-sm text-gray-600 mb-3 line-clamp-2">
            {site.description}
          </p>
        )}
        <div className="text-xs text-gray-500">
          Last updated {new Date(site.updatedAt).toLocaleDateString()}
        </div>
      </div>
      
      {isMoving && (
        <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-gray-200 rounded-lg shadow-lg z-10 p-2">
          <div className="text-xs font-semibold text-gray-500 px-2 py-1">Move to:</div>
          <button
            onClick={() => onMove(site.id, null)}
            className={`w-full text-left px-2 py-1.5 text-sm hover:bg-gray-100 rounded ${!site.projectId ? 'bg-blue-50 text-blue-700' : ''}`}
          >
            Standalone
          </button>
          {projects.map((project) => (
            <button
              key={project.id}
              onClick={() => onMove(site.id, project.id)}
              className={`w-full text-left px-2 py-1.5 text-sm hover:bg-gray-100 rounded ${site.projectId === project.id ? 'bg-blue-50 text-blue-700' : ''}`}
            >
              📁 {project.name}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
