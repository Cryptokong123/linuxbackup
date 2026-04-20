"use client";

import { useState, useEffect, useMemo } from 'react';
import { useStore } from '@/lib/store';
import { useRouter } from 'next/navigation';
import Editor from '@/components/Editor';
import ConfirmDialog from '@/components/ConfirmDialog';
import { useToastContext } from '@/contexts/ToastContext';

interface PageProps {
  params: {
    slug: string;
  };
}

export default function SitePage({ params }: PageProps) {
  const { slug } = params;
  const router = useRouter();
  
  const site = useStore((state) => state.getSite(slug));
  const allPages = useStore((state) => state.pages);
  const addPage = useStore((state) => state.addPage);
  const updatePage = useStore((state) => state.updatePage);
  const deletePage = useStore((state) => state.deletePage);
  const reorderPages = useStore((state) => state.reorderPages);
  const { showToast } = useToastContext();
  
  const pages = useMemo(() => {
    return site ? allPages.filter(p => p.siteId === site.id).sort((a, b) => a.position - b.position) : [];
  }, [allPages, site]);
  
  const [selectedPageId, setSelectedPageId] = useState<string | null>(null);
  const [isCreatingPage, setIsCreatingPage] = useState(false);
  const [newPageTitle, setNewPageTitle] = useState("");
  const [pageToDelete, setPageToDelete] = useState<string | null>(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [draggedPageId, setDraggedPageId] = useState<string | null>(null);
  const [dragOverIndex, setDragOverIndex] = useState<number | null>(null);

  // Set initial selected page
  useEffect(() => {
    if (pages.length > 0 && !selectedPageId) {
      setSelectedPageId(pages[0].id);
    }
  }, [pages, selectedPageId]);

  if (!site) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Site not found</h2>
          <button
            onClick={() => router.push('/app/sites')}
            className="text-blue-600 hover:text-blue-700"
          >
            Go back to sites
          </button>
        </div>
      </div>
    );
  }

  const selectedPage = pages.find(p => p.id === selectedPageId);

  const handleCreatePage = () => {
    if (newPageTitle.trim()) {
      const newPage = {
        title: newPageTitle.trim(),
        content: `# ${newPageTitle.trim()}\n\nStart writing...`,
        siteId: site.id,
        parentId: null,
        position: pages.length,
      };
      addPage(newPage);
      setNewPageTitle("");
      setIsCreatingPage(false);
    }
  };

  const handleUpdateContent = (content: string) => {
    if (selectedPageId) {
      updatePage(selectedPageId, { content });
    }
  };

  const handleDeletePage = (pageId: string) => {
    setPageToDelete(pageId);
    setShowDeleteConfirm(true);
  };

  const confirmDeletePage = () => {
    if (pageToDelete) {
      const pageTitle = pages.find(p => p.id === pageToDelete)?.title || 'Page';
      deletePage(pageToDelete);
      
      // If we deleted the selected page, select another one
      if (selectedPageId === pageToDelete) {
        const remainingPages = pages.filter(p => p.id !== pageToDelete);
        setSelectedPageId(remainingPages.length > 0 ? remainingPages[0].id : null);
      }
      
      showToast(`"${pageTitle}" deleted`, 'info');
      setShowDeleteConfirm(false);
      setPageToDelete(null);
    }
  };

  const handleDragStart = (e: React.DragEvent, pageId: string) => {
    setDraggedPageId(pageId);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDragOver = (e: React.DragEvent, index: number) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    setDragOverIndex(index);
  };

  const handleDragLeave = () => {
    setDragOverIndex(null);
  };

  const handleDrop = (e: React.DragEvent, targetIndex: number) => {
    e.preventDefault();
    
    if (draggedPageId && site) {
      const draggedIndex = pages.findIndex(p => p.id === draggedPageId);
      
      if (draggedIndex !== targetIndex && draggedIndex !== -1) {
        reorderPages(site.id, draggedPageId, targetIndex);
        showToast('Page reordered');
      }
    }
    
    setDraggedPageId(null);
    setDragOverIndex(null);
  };

  const handleDragEnd = () => {
    setDraggedPageId(null);
    setDragOverIndex(null);
  };

  return (
    <div className="flex h-full bg-white">
      {/* Sidebar - Pages List */}
      <aside className="w-64 border-r border-gray-200 flex flex-col">
        <div className="p-4 border-b border-gray-200">
          <div className="flex items-center justify-between mb-2">
            <button
              onClick={() => router.push('/app/sites')}
              className="text-gray-600 hover:text-gray-900"
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
            </button>
            <h2 className="text-sm font-semibold text-gray-900 truncate flex-1 mx-2">
              {site.name}
            </h2>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-4">
          <div className="mb-2">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-semibold text-gray-500 uppercase">Pages</span>
              <button
                onClick={() => setIsCreatingPage(true)}
                className="text-gray-400 hover:text-gray-600"
              >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                </svg>
              </button>
            </div>

            {isCreatingPage && (
              <div className="mb-2">
                <input
                  type="text"
                  value={newPageTitle}
                  onChange={(e) => setNewPageTitle(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      handleCreatePage();
                    } else if (e.key === 'Escape') {
                      setIsCreatingPage(false);
                      setNewPageTitle("");
                    }
                  }}
                  onBlur={() => {
                    if (!newPageTitle.trim()) {
                      setIsCreatingPage(false);
                    }
                  }}
                  placeholder="Page title..."
                  className="w-full px-2 py-1.5 text-sm border border-blue-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                  autoFocus
                />
              </div>
            )}

            <div className="space-y-1">
              {pages.map((page, index) => (
                <div 
                  key={page.id} 
                  className={`group/page relative flex items-center gap-1 ${
                    dragOverIndex === index ? 'border-t-2 border-blue-500' : ''
                  }`}
                  onDragOver={(e) => handleDragOver(e, index)}
                  onDragLeave={handleDragLeave}
                  onDrop={(e) => handleDrop(e, index)}
                >
                  <button
                    draggable
                    onDragStart={(e) => handleDragStart(e, page.id)}
                    onDragEnd={handleDragEnd}
                    onClick={() => setSelectedPageId(page.id)}
                    className={`flex-1 text-left px-3 py-2 rounded-lg text-sm transition-colors flex items-center gap-2 ${
                      selectedPageId === page.id
                        ? 'bg-blue-50 text-blue-700 font-medium'
                        : 'text-gray-700 hover:bg-gray-100'
                    } ${draggedPageId === page.id ? 'opacity-50' : ''}`}
                  >
                    <svg 
                      className="w-3 h-3 text-gray-400 opacity-0 group-hover/page:opacity-100" 
                      fill="none" 
                      viewBox="0 0 24 24" 
                      stroke="currentColor"
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 8h16M4 16h16" />
                    </svg>
                    <span className="flex-1">{page.title}</span>
                  </button>
                  <button
                    onClick={() => handleDeletePage(page.id)}
                    className="opacity-0 group-hover/page:opacity-100 p-1 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded"
                    title="Delete page"
                  >
                    <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                  </button>
                </div>
              ))}
            </div>

            {pages.length === 0 && !isCreatingPage && (
              <div className="text-center py-8 text-sm text-gray-500">
                No pages yet
              </div>
            )}
          </div>
        </div>
      </aside>

      {/* Main Editor Area */}
      <div className="flex-1 flex flex-col">
        {selectedPage ? (
          <div className="flex-1 overflow-y-auto">
            <Editor
              content={selectedPage.content}
              onChange={handleUpdateContent}
            />
          </div>
        ) : (
          <div className="flex-1 flex items-center justify-center">
            <div className="text-center">
              <div className="text-6xl mb-4">📄</div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">
                No page selected
              </h3>
              <p className="text-gray-600 mb-6">
                Select a page from the sidebar or create a new one
              </p>
              <button
                onClick={() => setIsCreatingPage(true)}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                Create first page
              </button>
            </div>
          </div>
        )}
      </div>

      <ConfirmDialog
        isOpen={showDeleteConfirm}
        title="Delete Page"
        message={`Are you sure you want to delete "${pages.find(p => p.id === pageToDelete)?.title}"? This action cannot be undone.`}
        confirmText="Delete"
        onConfirm={confirmDeletePage}
        onCancel={() => {
          setShowDeleteConfirm(false);
          setPageToDelete(null);
        }}
        danger
      />
    </div>
  );
}
