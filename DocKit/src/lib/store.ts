import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface Page {
  id: string;
  title: string;
  content: string;
  parentId: string | null;
  siteId: string;
  position: number;
  createdAt: string;
  updatedAt: string;
}

export interface Site {
  id: string;
  name: string;
  slug: string;
  description: string;
  projectId: string | null; // Sites can be standalone or belong to a project
  color: string;
  createdAt: string;
  updatedAt: string;
}

export interface Project {
  id: string;
  name: string;
  slug: string;
  createdAt: string;
  updatedAt: string;
}

interface AppState {
  projects: Project[];
  sites: Site[];
  pages: Page[];
  
  // Project actions
  addProject: (project: Omit<Project, 'id' | 'createdAt' | 'updatedAt'>) => void;
  updateProject: (id: string, updates: Partial<Project>) => void;
  deleteProject: (id: string) => void;
  getProject: (slug: string) => Project | undefined;
  
  // Site actions
  addSite: (site: Omit<Site, 'id' | 'createdAt' | 'updatedAt'>) => void;
  updateSite: (id: string, updates: Partial<Site>) => void;
  deleteSite: (id: string) => void;
  getSite: (slug: string) => Site | undefined;
  getProjectSites: (projectId: string) => Site[];
  getStandaloneSites: () => Site[];
  
  // Page actions
  addPage: (page: Omit<Page, 'id' | 'createdAt' | 'updatedAt'>) => void;
  updatePage: (id: string, updates: Partial<Page>) => void;
  deletePage: (id: string) => void;
  reorderPages: (siteId: string, pageId: string, newPosition: number) => void;
  getSitePages: (siteId: string) => Page[];
  getPage: (id: string) => Page | undefined;
}

const generateId = () => Math.random().toString(36).substring(2, 11);

const initialProjects: Project[] = [
  {
    id: 'p1',
    name: 'Start Guide',
    slug: 'start-guide',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
];

const initialSites: Site[] = [
  {
    id: 'site1',
    name: 'Getting Started',
    slug: 'getting-started',
    description: 'Introduction and setup guide for new users',
    projectId: 'p1',
    color: 'bg-blue-500',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'site2',
    name: 'API Documentation',
    slug: 'api-documentation',
    description: 'Complete API reference and examples',
    projectId: null, // Standalone site
    color: 'bg-purple-500',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
];

const initialPages: Page[] = [
  {
    id: 'p1',
    title: 'Welcome',
    content: '# Welcome\n\nThis is your first page. Start editing!',
    parentId: null,
    siteId: 'site1',
    position: 0,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'p2',
    title: 'Installation',
    content: '# Installation\n\nLearn how to install the package.',
    parentId: null,
    siteId: 'site1',
    position: 1,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
];

export const useStore = create<AppState>()(
  persist(
    (set, get) => ({
      projects: [],
      sites: [],
      pages: [],

      // Project actions
      addProject: (project) => {
        const newProject: Project = {
          ...project,
          id: generateId(),
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        };
        set((state) => ({
          projects: [...state.projects, newProject],
        }));
      },

      updateProject: (id, updates) => {
        set((state) => ({
          projects: state.projects.map((p) =>
            p.id === id ? { ...p, ...updates, updatedAt: new Date().toISOString() } : p
          ),
        }));
      },

      deleteProject: (id) => {
        // When deleting a project, sites become standalone (projectId = null)
        set((state) => ({
          projects: state.projects.filter((p) => p.id !== id),
          sites: state.sites.map((s) => 
            s.projectId === id ? { ...s, projectId: null } : s
          ),
        }));
      },

      getProject: (slug) => {
        return get().projects.find((p) => p.slug === slug);
      },

      // Site actions
      addSite: (site) => {
        const newSite: Site = {
          ...site,
          id: generateId(),
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        };
        set((state) => ({
          sites: [...state.sites, newSite],
        }));
      },

      updateSite: (id, updates) => {
        set((state) => ({
          sites: state.sites.map((s) =>
            s.id === id ? { ...s, ...updates, updatedAt: new Date().toISOString() } : s
          ),
        }));
      },

      deleteSite: (id) => {
        set((state) => ({
          sites: state.sites.filter((s) => s.id !== id),
          pages: state.pages.filter((p) => p.siteId !== id),
        }));
      },

      getSite: (slug) => {
        return get().sites.find((s) => s.slug === slug);
      },

      getProjectSites: (projectId) => {
        return get().sites.filter((s) => s.projectId === projectId);
      },

      getStandaloneSites: () => {
        return get().sites.filter((s) => s.projectId === null);
      },

      // Page actions
      addPage: (page) => {
        const newPage: Page = {
          ...page,
          id: generateId(),
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        };
        set((state) => ({
          pages: [...state.pages, newPage],
        }));
      },

      updatePage: (id, updates) => {
        set((state) => ({
          pages: state.pages.map((p) =>
            p.id === id ? { ...p, ...updates, updatedAt: new Date().toISOString() } : p
          ),
        }));
      },

      deletePage: (id) => {
        set((state) => ({
          pages: state.pages.filter((p) => p.id !== id && p.parentId !== id),
        }));
      },

      reorderPages: (siteId, pageId, newPosition) => {
        set((state) => {
          const sitePages = state.pages.filter((p) => p.siteId === siteId);
          const pageToMove = sitePages.find((p) => p.id === pageId);
          
          if (!pageToMove) return state;
          
          const oldPosition = pageToMove.position;
          
          // Update positions
          const updatedPages = state.pages.map((page) => {
            if (page.siteId !== siteId) return page;
            
            if (page.id === pageId) {
              return { ...page, position: newPosition, updatedAt: new Date().toISOString() };
            }
            
            // Shift other pages
            if (oldPosition < newPosition) {
              // Moving down: shift pages between old and new position up
              if (page.position > oldPosition && page.position <= newPosition) {
                return { ...page, position: page.position - 1 };
              }
            } else {
              // Moving up: shift pages between new and old position down
              if (page.position >= newPosition && page.position < oldPosition) {
                return { ...page, position: page.position + 1 };
              }
            }
            
            return page;
          });
          
          return { pages: updatedPages };
        });
      },

      getSitePages: (siteId) => {
        return get().pages.filter((p) => p.siteId === siteId);
      },

      getPage: (id) => {
        return get().pages.find((p) => p.id === id);
      },
    }),
    {
      name: 'dockit-storage',
      skipHydration: true,
    }
  )
);

// Initialize with default data if empty
if (typeof window !== 'undefined') {
  const state = useStore.getState();
  if (state.projects.length === 0) {
    initialProjects.forEach(project => state.addProject(project));
  }
  if (state.sites.length === 0) {
    initialSites.forEach(site => state.addSite(site));
  }
  if (state.pages.length === 0) {
    initialPages.forEach(page => state.addPage(page));
  }
}
