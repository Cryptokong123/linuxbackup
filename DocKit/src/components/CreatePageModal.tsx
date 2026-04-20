"use client";

import { useState, useMemo } from 'react';
import { useStore } from '@/lib/store';

interface CreatePageModalProps {
  isOpen: boolean;
  onClose: () => void;
  projectId: string;
  parentId?: string | null;
}

export default function CreatePageModal({ isOpen, onClose, projectId, parentId = null }: CreatePageModalProps) {
  const [title, setTitle] = useState('');
  const addPage = useStore((state) => state.addPage);
  const allPages = useStore((state) => state.pages);
  
  // Memoize the filtered pages to prevent recalculation
  const pages = useMemo(() => 
    allPages.filter(p => p.projectId === projectId),
    [allPages, projectId]
  );

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    const position = pages.filter(p => p.parentId === parentId).length;
    
    addPage({
      title: title.trim(),
      content: `# ${title.trim()}\n\nStart writing your content here...`,
      parentId,
      projectId,
      position,
    });

    setTitle('');
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50" onClick={onClose}>
      <div className="bg-white rounded-lg shadow-xl max-w-md w-full mx-4" onClick={(e) => e.stopPropagation()}>
        <div className="p-6">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Create New Page</h2>
          
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Page Title
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., Getting Started"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                autoFocus
              />
            </div>

            <div className="flex gap-3 pt-4">
              <button
                type="button"
                onClick={onClose}
                className="flex-1 px-4 py-2 border border-gray-300 rounded-lg font-medium text-gray-700 hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={!title.trim()}
                className="flex-1 px-4 py-2 bg-primary-600 text-white rounded-lg font-medium hover:bg-primary-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Create Page
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
