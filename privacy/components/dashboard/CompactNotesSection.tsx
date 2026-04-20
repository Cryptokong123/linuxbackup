'use client';

import { useState, useEffect } from 'react';

interface Note {
  id: string;
  title?: string;
  content: string;
  createdAt: string;
  updatedAt: string;
}

interface CompactNotesSectionProps {
  userId: string;
}

export function CompactNotesSection({ userId }: CompactNotesSectionProps) {
  const [notes, setNotes] = useState<Note[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isAdding, setIsAdding] = useState(false);
  const [newNote, setNewNote] = useState('');

  useEffect(() => {
    fetchNotes();
  }, []);

  const fetchNotes = async () => {
    try {
      const response = await fetch('/api/notes');
      if (response.ok) {
        const data = await response.json();
        setNotes(data.slice(0, 3)); // Show only latest 3 notes
      }
    } catch (error) {
      console.error('Failed to fetch notes:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const saveNote = async () => {
    if (!newNote.trim()) return;

    try {
      const response = await fetch('/api/notes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content: newNote }),
      });

      if (response.ok) {
        const savedNote = await response.json();
        setNotes([savedNote, ...notes.slice(0, 2)]); // Keep only 3 notes
        setNewNote('');
        setIsAdding(false);
      }
    } catch (error) {
      console.error('Failed to save note:', error);
    }
  };

  const deleteNote = async (id: string) => {
    try {
      const response = await fetch(`/api/notes/${id}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        setNotes(notes.filter(note => note.id !== id));
        // Fetch fresh data to potentially show the 4th note
        fetchNotes();
      }
    } catch (error) {
      console.error('Failed to delete note:', error);
    }
  };

  if (isLoading) {
    return (
      <div className="mt-4 pt-4 border-t border-zinc-700/30">
        <div className="flex items-center justify-between mb-3">
          <h4 className="text-sm font-medium text-white">Quick Notes</h4>
          <div className="w-4 h-4 bg-zinc-700 rounded animate-pulse"></div>
        </div>
        <div className="space-y-2">
          <div className="h-3 bg-zinc-700 rounded w-3/4 animate-pulse"></div>
          <div className="h-3 bg-zinc-700 rounded w-1/2 animate-pulse"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="mt-4 pt-4 border-t border-zinc-700/30">
      <div className="flex items-center justify-between mb-3">
        <h4 className="text-sm font-medium text-white">Quick Notes</h4>
        <button
          onClick={() => setIsAdding(true)}
          className="p-1 text-gray-400 hover:text-blue-400 transition-colors"
          title="Add note"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
        </button>
      </div>

      {/* Add new note form */}
      {isAdding && (
        <div className="mb-3 p-2 bg-zinc-700/30 rounded border border-zinc-600/30">
          <textarea
            placeholder="Quick note..."
            value={newNote}
            onChange={(e) => setNewNote(e.target.value)}
            className="w-full px-2 py-1 bg-zinc-600/50 text-white placeholder-gray-400 rounded border border-zinc-500/50 focus:border-blue-500 focus:outline-none resize-none text-xs"
            rows={2}
            autoFocus
          />
          <div className="flex gap-1 mt-2">
            <button
              onClick={saveNote}
              disabled={!newNote.trim()}
              className="px-2 py-1 bg-green-600 text-white text-xs rounded hover:bg-green-700 transition-colors disabled:opacity-50"
            >
              Save
            </button>
            <button
              onClick={() => {
                setIsAdding(false);
                setNewNote('');
              }}
              className="px-2 py-1 bg-gray-600 text-white text-xs rounded hover:bg-gray-700 transition-colors"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* Notes list */}
      <div className="space-y-2 max-h-32 overflow-y-auto">
        {notes.length === 0 ? (
          <div className="text-center py-2 text-gray-500">
            <p className="text-xs">No notes yet</p>
          </div>
        ) : (
          notes.map((note) => (
            <div key={note.id} className="group flex items-start gap-2 p-2 bg-zinc-700/20 rounded border border-zinc-600/20">
              <div className="flex-1 min-w-0">
                <p className="text-xs text-gray-300 line-clamp-2 break-words">{note.content}</p>
                <p className="text-xs text-gray-500 mt-1">
                  {new Date(note.createdAt).toLocaleDateString()}
                </p>
              </div>
              <button
                onClick={() => deleteNote(note.id)}
                className="opacity-0 group-hover:opacity-100 p-1 text-gray-500 hover:text-red-400 transition-all flex-shrink-0"
                title="Delete note"
              >
                <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
}