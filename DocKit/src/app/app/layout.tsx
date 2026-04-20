"use client";

import Link from "next/link";
import { useStore } from "@/lib/store";
import StoreProvider from "@/components/StoreProvider";
import { ToastProvider, useToastContext } from "@/contexts/ToastContext";
import ConfirmDialog from "@/components/ConfirmDialog";
import { useState, useMemo } from "react";

export default function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <StoreProvider>
      <ToastProvider>
        <AppLayoutContent>{children}</AppLayoutContent>
      </ToastProvider>
    </StoreProvider>
  );
}

function AppLayoutContent({ children }: { children: React.ReactNode }) {
  const projects = useStore((state) => state.projects);
  const sites = useStore((state) => state.sites);
  const addProject = useStore((state) => state.addProject);
  const addSite = useStore((state) => state.addSite);
  const getStandaloneSites = useStore((state) => state.getStandaloneSites);
  
  const [isCreatingProject, setIsCreatingProject] = useState(false);
  const [newProjectName, setNewProjectName] = useState("");
  const [isCreatingSite, setIsCreatingSite] = useState(false);
  const [newSiteName, setNewSiteName] = useState("");
  const [creatingInProject, setCreatingInProject] = useState<string | null>(null);

  const standaloneSites = useMemo(() => getStandaloneSites(), [sites]);

  const handleCreateProject = (e: React.FormEvent) => {
    e.preventDefault();
    if (newProjectName.trim()) {
      addProject({
        name: newProjectName.trim(),
        slug: newProjectName.toLowerCase().replace(/\s+/g, '-'),
      });
      setNewProjectName("");
      setIsCreatingProject(false);
    }
  };

  const handleCreateSite = (e: React.FormEvent, projectId: string | null = null) => {
    e.preventDefault();
    if (newSiteName.trim()) {
      addSite({
        name: newSiteName.trim(),
        slug: newSiteName.toLowerCase().replace(/\s+/g, '-'),
        description: '',
        projectId,
        color: 'bg-blue-500',
      });
      setNewSiteName("");
      setIsCreatingSite(false);
      setCreatingInProject(null);
    }
  };

  const cancelCreateSite = () => {
    setNewSiteName("");
    setIsCreatingSite(false);
    setCreatingInProject(null);
  };

  return (
    <div className="flex h-screen bg-gray-50">
      {/* Sidebar */}
      <aside className="w-64 bg-white border-r border-gray-200 flex flex-col">
        {/* Logo */}
        <div className="h-16 flex items-center px-6 border-b border-gray-200">
          <Link href="/app" className="text-xl font-bold text-blue-600">
            DocKit
          </Link>
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto p-4">
          <div className="space-y-1">
            <NavItem href="/app" icon="🏠" label="Home" />
            <NavItem href="/app/sites" icon="📚" label="Docs sites" />
            <NavItem href="/app/settings" icon="⚙️" label="Settings" />
          </div>

          {/* Projects Section */}
          <div className="mt-8">
            <div className="flex items-center justify-between px-3 mb-2">
              <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Projects</span>
              <button
                onClick={() => setIsCreatingProject(true)}
                className="text-gray-400 hover:text-gray-600"
              >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                </svg>
              </button>
            </div>
            <div className="space-y-1">
              {isCreatingProject && (
                <form onSubmit={handleCreateProject} className="px-3 py-2">
                  <input
                    type="text"
                    value={newProjectName}
                    onChange={(e) => setNewProjectName(e.target.value)}
                    onBlur={() => {
                      if (!newProjectName.trim()) {
                        setIsCreatingProject(false);
                      }
                    }}
                    placeholder="Project name..."
                    className="w-full px-2 py-1 text-sm border border-blue-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                    autoFocus
                  />
                </form>
              )}
              {projects.length === 0 && !isCreatingProject ? (
                <div className="px-3 py-2 text-sm text-gray-500">
                  No projects yet
                </div>
              ) : (
                projects.map((project) => (
                  <ProjectItem 
                    key={project.id} 
                    project={project}
                    onCreateSite={(projectId) => {
                      setCreatingInProject(projectId);
                      setIsCreatingSite(true);
                    }}
                    isCreatingSite={creatingInProject === project.id}
                    newSiteName={newSiteName}
                    setNewSiteName={setNewSiteName}
                    handleCreateSite={(e) => handleCreateSite(e, project.id)}
                    cancelCreateSite={cancelCreateSite}
                  />
                ))
              )}
            </div>
          </div>

          {/* Sites Section */}
          <div className="mt-8">
            <div className="flex items-center justify-between px-3 mb-2">
              <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Sites</span>
              <button
                onClick={() => {
                  setCreatingInProject(null);
                  setIsCreatingSite(true);
                }}
                className="text-gray-400 hover:text-gray-600"
              >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                </svg>
              </button>
            </div>
            <div className="space-y-1">
              {isCreatingSite && creatingInProject === null && (
                <div className="px-3 py-2">
                  <form onSubmit={(e) => handleCreateSite(e, null)}>
                    <input
                      type="text"
                      value={newSiteName}
                      onChange={(e) => setNewSiteName(e.target.value)}
                      onBlur={cancelCreateSite}
                      onKeyDown={(e) => {
                        if (e.key === 'Escape') {
                          cancelCreateSite();
                        }
                      }}
                      placeholder="Site name..."
                      className="w-full px-2 py-1 text-sm border border-blue-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                      autoFocus
                    />
                  </form>
                </div>
              )}
              {standaloneSites.length === 0 && !(isCreatingSite && creatingInProject === null) ? (
                <div className="px-3 py-2 text-sm text-gray-500">
                  No standalone sites
                </div>
              ) : (
                standaloneSites.map((site) => (
                  <StandaloneSiteItem key={site.id} site={site} projects={projects} />
                ))
              )}
            </div>
          </div>
        </nav>

        {/* User Menu */}
        <div className="p-4 border-t border-gray-200">
          <button className="w-full flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-gray-100 transition-colors">
            <div className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center text-white font-semibold">
              U
            </div>
            <div className="flex-1 text-left">
              <div className="text-sm font-medium text-gray-900">User Name</div>
              <div className="text-xs text-gray-500">Free Plan</div>
            </div>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-hidden">
        {children}
      </main>
    </div>
  );
}

function NavItem({ href, icon, label }: { href: string; icon: string; label: string }) {
  return (
    <Link
      href={href}
      className="flex items-center gap-3 px-3 py-2 rounded-lg text-gray-700 hover:bg-gray-100 transition-colors"
    >
      <span className="text-lg">{icon}</span>
      <span className="text-sm font-medium">{label}</span>
    </Link>
  );
}

function ProjectItem({ 
  project, 
  onCreateSite,
  isCreatingSite,
  newSiteName,
  setNewSiteName,
  handleCreateSite,
  cancelCreateSite
}: { 
  project: { id: string; name: string; slug: string };
  onCreateSite: (projectId: string) => void;
  isCreatingSite: boolean;
  newSiteName: string;
  setNewSiteName: (name: string) => void;
  handleCreateSite: (e: React.FormEvent) => void;
  cancelCreateSite: () => void;
}) {
  const [isExpanded, setIsExpanded] = useState(false);
  const [movingSiteId, setMovingSiteId] = useState<string | null>(null);
  const [isDragOver, setIsDragOver] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editName, setEditName] = useState(project.name);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [showMenu, setShowMenu] = useState(false);
  
  const allSites = useStore((state) => state.sites);
  const updateSite = useStore((state) => state.updateSite);
  const updateProject = useStore((state) => state.updateProject);
  const deleteProject = useStore((state) => state.deleteProject);
  const projects = useStore((state) => state.projects);
  const { showToast } = useToastContext();
  
  const sites = useMemo(() => {
    return allSites.filter(s => s.projectId === project.id);
  }, [allSites, project.id]);

  const handleMoveSite = (siteId: string, newProjectId: string | null) => {
    updateSite(siteId, { projectId: newProjectId });
    setMovingSiteId(null);
    showToast('Site moved successfully');
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(false);
    
    const siteId = e.dataTransfer.getData('siteId');
    if (siteId) {
      handleMoveSite(siteId, project.id);
    }
  };

  const handleRename = () => {
    if (editName.trim() && editName !== project.name) {
      updateProject(project.id, { 
        name: editName.trim(),
        slug: editName.toLowerCase().replace(/\s+/g, '-')
      });
      showToast('Project renamed');
    }
    setIsEditing(false);
    setShowMenu(false);
  };

  const handleDelete = () => {
    deleteProject(project.id);
    showToast('Project deleted', 'info');
    setShowDeleteConfirm(false);
  };

  return (
    <>
      <div>
        <div 
          className={`flex items-center gap-1 group/project ${isDragOver ? 'bg-blue-50 rounded-lg' : ''}`}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
        >
          {isEditing ? (
            <div className="flex-1 px-3 py-2">
              <input
                type="text"
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleRename();
                  if (e.key === 'Escape') {
                    setIsEditing(false);
                    setEditName(project.name);
                  }
                }}
                onBlur={handleRename}
                className="w-full px-2 py-1 text-sm border border-blue-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                autoFocus
              />
            </div>
          ) : (
            <>
              <button
                onClick={() => setIsExpanded(!isExpanded)}
                className={`flex-1 flex items-center gap-2 px-3 py-2 rounded-lg text-gray-700 hover:bg-gray-100 transition-colors ${isDragOver ? 'bg-blue-100 border-2 border-blue-400 border-dashed' : ''}`}
              >
                <svg
                  className={`w-3 h-3 transition-transform ${isExpanded ? 'rotate-90' : ''}`}
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
                <span className="text-sm">📁</span>
                <span className="text-sm flex-1 truncate text-left">{project.name}</span>
                <span className="text-xs text-gray-400">{sites.length}</span>
              </button>
              <button
                onClick={() => onCreateSite(project.id)}
                className="p-1.5 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded opacity-0 group-hover/project:opacity-100"
                title="Add site to project"
              >
                <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                </svg>
              </button>
              <div className="relative">
                <button
                  onClick={() => setShowMenu(!showMenu)}
                  className="p-1.5 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded opacity-0 group-hover/project:opacity-100"
                  title="More options"
                >
                  <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 5v.01M12 12v.01M12 19v.01M12 6a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2z" />
                  </svg>
                </button>
                {showMenu && (
                  <div className="absolute right-0 top-full mt-1 bg-white border border-gray-200 rounded-lg shadow-lg z-50 min-w-[150px] py-1">
                    <button
                      onClick={() => {
                        setIsEditing(true);
                        setShowMenu(false);
                      }}
                      className="w-full text-left px-3 py-2 text-sm hover:bg-gray-100 flex items-center gap-2"
                    >
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                      </svg>
                      Rename
                    </button>
                    <button
                      onClick={() => {
                        setShowDeleteConfirm(true);
                        setShowMenu(false);
                      }}
                      className="w-full text-left px-3 py-2 text-sm hover:bg-red-50 text-red-600 flex items-center gap-2"
                    >
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                      </svg>
                      Delete
                    </button>
                  </div>
                )}
              </div>
            </>
          )}
        </div>
        {isExpanded && (
          <div className="ml-6 mt-1 space-y-1">
            {isCreatingSite && (
              <div className="px-3 py-2">
                <form onSubmit={handleCreateSite}>
                  <input
                    type="text"
                    value={newSiteName}
                    onChange={(e) => setNewSiteName(e.target.value)}
                    onBlur={cancelCreateSite}
                    onKeyDown={(e) => {
                      if (e.key === 'Escape') {
                        cancelCreateSite();
                      }
                    }}
                    placeholder="Site name..."
                    className="w-full px-2 py-1 text-sm border border-blue-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                    autoFocus
                  />
                </form>
              </div>
            )}
            {sites.map((site) => (
              <SiteItemInProject 
                key={site.id} 
                site={site} 
                projects={projects}
                currentProjectId={project.id}
                movingSiteId={movingSiteId}
                setMovingSiteId={setMovingSiteId}
                handleMoveSite={handleMoveSite}
              />
            ))}
            {sites.length === 0 && !isCreatingSite && (
              <div className="px-3 py-1.5 text-xs text-gray-500">
                No sites yet
              </div>
            )}
          </div>
        )}
      </div>

      <ConfirmDialog
        isOpen={showDeleteConfirm}
        title="Delete Project"
        message={`Are you sure you want to delete "${project.name}"? ${sites.length > 0 ? `This will make ${sites.length} site(s) standalone.` : ''}`}
        confirmText="Delete"
        onConfirm={handleDelete}
        onCancel={() => setShowDeleteConfirm(false)}
        danger
      />
    </>
  );
}

function SiteItemInProject({
  site,
  projects,
  currentProjectId,
  movingSiteId,
  setMovingSiteId,
  handleMoveSite
}: {
  site: any;
  projects: any[];
  currentProjectId: string;
  movingSiteId: string | null;
  setMovingSiteId: (id: string | null) => void;
  handleMoveSite: (siteId: string, projectId: string | null) => void;
}) {
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const deleteSite = useStore((state) => state.deleteSite);
  const pages = useStore((state) => state.pages);
  const { showToast } = useToastContext();

  const sitePages = pages.filter(p => p.siteId === site.id);

  const handleDragStart = (e: React.DragEvent) => {
    e.dataTransfer.setData('siteId', site.id);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDelete = () => {
    deleteSite(site.id);
    showToast('Site deleted', 'info');
    setShowDeleteConfirm(false);
  };

  return (
    <>
      <div className="relative group/site">
        <div className="flex items-center gap-1">
          <Link
            href={`/app/sites/${site.slug}`}
            draggable
            onDragStart={handleDragStart}
            className="flex-1 flex items-center gap-2 px-3 py-1.5 rounded-lg text-gray-600 hover:bg-gray-100 transition-colors text-sm"
          >
            <span>📄</span>
            <span className="truncate">{site.name}</span>
          </Link>
          <button
            onClick={() => setMovingSiteId(movingSiteId === site.id ? null : site.id)}
            className="opacity-0 group-hover/site:opacity-100 p-1 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded"
            title="Move site"
          >
            <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7h12M8 12h12m-12 5h12M4 7h.01M4 12h.01M4 17h.01" />
            </svg>
          </button>
          <button
            onClick={() => setShowDeleteConfirm(true)}
            className="opacity-0 group-hover/site:opacity-100 p-1 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded"
            title="Delete site"
          >
            <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
            </svg>
          </button>
        </div>
        {movingSiteId === site.id && (
          <div className="absolute left-full top-0 ml-2 bg-white border border-gray-200 rounded-lg shadow-lg z-50 min-w-[150px]">
            <div className="text-xs font-semibold text-gray-500 px-3 py-2 border-b">Move to:</div>
            <button
              onClick={() => handleMoveSite(site.id, null)}
              className="w-full text-left px-3 py-2 text-sm hover:bg-gray-100"
            >
              Standalone
            </button>
            {projects.filter(p => p.id !== currentProjectId).map((p) => (
              <button
                key={p.id}
                onClick={() => handleMoveSite(site.id, p.id)}
                className="w-full text-left px-3 py-2 text-sm hover:bg-gray-100"
              >
                {p.name}
              </button>
            ))}
          </div>
        )}
      </div>

      <ConfirmDialog
        isOpen={showDeleteConfirm}
        title="Delete Site"
        message={`Are you sure you want to delete "${site.name}"? ${sitePages.length > 0 ? `This will also delete ${sitePages.length} page(s).` : ''}`}
        confirmText="Delete"
        onConfirm={handleDelete}
        onCancel={() => setShowDeleteConfirm(false)}
        danger
      />
    </>
  );
}

function StandaloneSiteItem({ 
  site, 
  projects 
}: { 
  site: any;
  projects: any[];
}) {
  const [isMoving, setIsMoving] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const updateSite = useStore((state) => state.updateSite);
  const deleteSite = useStore((state) => state.deleteSite);
  const pages = useStore((state) => state.pages);
  const { showToast } = useToastContext();

  const sitePages = pages.filter(p => p.siteId === site.id);

  const handleMoveSite = (newProjectId: string | null) => {
    updateSite(site.id, { projectId: newProjectId });
    setIsMoving(false);
    showToast('Site moved successfully');
  };

  const handleDragStart = (e: React.DragEvent) => {
    e.dataTransfer.setData('siteId', site.id);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDelete = () => {
    deleteSite(site.id);
    showToast('Site deleted', 'info');
    setShowDeleteConfirm(false);
  };

  return (
    <>
      <div className="relative group/site">
        <div className="flex items-center gap-1">
          <Link
            href={`/app/sites/${site.slug}`}
            draggable
            onDragStart={handleDragStart}
            className="flex-1 flex items-center gap-2 px-3 py-2 rounded-lg text-gray-700 hover:bg-gray-100 transition-colors text-sm"
          >
            <span>📄</span>
            <span className="truncate">{site.name}</span>
          </Link>
          <button
            onClick={() => setIsMoving(!isMoving)}
            className="opacity-0 group-hover/site:opacity-100 p-1 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded"
            title="Move site"
          >
            <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7h12M8 12h12m-12 5h12M4 7h.01M4 12h.01M4 17h.01" />
            </svg>
          </button>
          <button
            onClick={() => setShowDeleteConfirm(true)}
            className="opacity-0 group-hover/site:opacity-100 p-1 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded"
            title="Delete site"
          >
            <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
            </svg>
          </button>
        </div>
        {isMoving && (
          <div className="absolute left-full top-0 ml-2 bg-white border border-gray-200 rounded-lg shadow-lg z-50 min-w-[150px]">
            <div className="text-xs font-semibold text-gray-500 px-3 py-2 border-b">Move to:</div>
            {projects.map((project) => (
              <button
                key={project.id}
                onClick={() => handleMoveSite(project.id)}
                className="w-full text-left px-3 py-2 text-sm hover:bg-gray-100"
              >
                {project.name}
              </button>
            ))}
          </div>
        )}
      </div>

      <ConfirmDialog
        isOpen={showDeleteConfirm}
        title="Delete Site"
        message={`Are you sure you want to delete "${site.name}"? ${sitePages.length > 0 ? `This will also delete ${sitePages.length} page(s).` : ''}`}
        confirmText="Delete"
        onConfirm={handleDelete}
        onCancel={() => setShowDeleteConfirm(false)}
        danger
      />
    </>
  );
}
