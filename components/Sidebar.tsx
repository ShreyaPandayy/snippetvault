import React from 'react';
import { Plus, Search, Trash2, Code2, FileCode } from 'lucide-react';
import { Note } from '../types';

interface SidebarProps {
  notes: Note[];
  activeNoteId: string | null;
  onSelectNote: (id: string) => void;
  onAddNote: () => void;
  onDeleteNote: (id: string, e: React.MouseEvent) => void;
  searchTerm: string;
  onSearchChange: (term: string) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  notes,
  activeNoteId,
  onSelectNote,
  onAddNote,
  onDeleteNote,
  searchTerm,
  onSearchChange,
}) => {
  const filteredNotes = notes.filter(
    (note) =>
      note.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      note.content.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="flex flex-col h-full bg-slate-900 border-r border-slate-800 w-full md:w-80 flex-shrink-0">
      <div className="p-4 border-b border-slate-800">
        <div className="flex items-center gap-2 mb-6">
            <div className="bg-blue-600 p-2 rounded-lg">
                <Code2 className="w-6 h-6 text-white" />
            </div>
            <h1 className="text-xl font-bold text-white tracking-tight">SnippetVault</h1>
        </div>
        
        <button
          onClick={onAddNote}
          className="w-full bg-blue-600 hover:bg-blue-500 text-white font-medium py-2.5 px-4 rounded-lg flex items-center justify-center gap-2 transition-colors duration-200 mb-4 shadow-lg shadow-blue-900/20"
        >
          <Plus size={18} />
          <span>New Snippet</span>
        </button>

        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400" size={16} />
          <input
            type="text"
            placeholder="Search snippets..."
            value={searchTerm}
            onChange={(e) => onSearchChange(e.target.value)}
            className="w-full bg-slate-800 text-slate-200 pl-10 pr-4 py-2 rounded-lg border border-slate-700 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all placeholder-slate-500 text-sm"
          />
        </div>
      </div>

      <div className="flex-1 overflow-y-auto">
        {filteredNotes.length === 0 ? (
          <div className="p-8 text-center text-slate-500">
            <FileCode className="w-12 h-12 mx-auto mb-3 opacity-20" />
            <p className="text-sm">No snippets found.</p>
          </div>
        ) : (
          <div className="divide-y divide-slate-800/50">
            {filteredNotes.map((note) => (
              <div
                key={note.id}
                onClick={() => onSelectNote(note.id)}
                className={`group p-4 cursor-pointer hover:bg-slate-800/50 transition-colors duration-150 relative ${
                  activeNoteId === note.id ? 'bg-slate-800 border-l-4 border-blue-500' : 'border-l-4 border-transparent'
                }`}
              >
                <div className="flex justify-between items-start mb-1">
                  <h3 className={`font-medium truncate pr-6 ${
                    activeNoteId === note.id ? 'text-blue-400' : 'text-slate-200 group-hover:text-blue-300'
                  }`}>
                    {note.title || 'Untitled Snippet'}
                  </h3>
                  <button
                    onClick={(e) => onDeleteNote(note.id, e)}
                    className="absolute right-2 top-3 p-2 text-slate-500 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-opacity"
                    title="Delete note"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
                <p className="text-xs text-slate-500 truncate font-mono">
                  {new Date(note.updatedAt).toLocaleDateString(undefined, {
                    month: 'short',
                    day: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit'
                  })}
                </p>
                <p className="text-xs text-slate-600 mt-2 line-clamp-2">
                    {note.content.slice(0, 100).replace(/[#*`]/g, '') || 'Empty snippet...'}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
