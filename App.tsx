import React, { useState, useEffect } from 'react';
import { Sidebar } from './components/Sidebar';
import { Editor } from './components/Editor';
import { Note } from './types';
import { Code2 } from 'lucide-react';

const LOCAL_STORAGE_KEY = 'snippetvault-notes';

const App: React.FC = () => {
  const [notes, setNotes] = useState<Note[]>([]);
  const [activeNoteId, setActiveNoteId] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [isSidebarOpen, setIsSidebarOpen] = useState(true); // For mobile responsiveness logic if needed, currently defaults open

  // Load notes from local storage on mount
  useEffect(() => {
    const savedNotes = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (savedNotes) {
      try {
        setNotes(JSON.parse(savedNotes));
      } catch (e) {
        console.error("Failed to parse notes", e);
      }
    } else {
        // Initial welcome note
        const initialNote: Note = {
            id: 'welcome-note',
            title: 'Welcome to SnippetVault',
            content: `# Welcome to SnippetVault\n\nThis is your new home for code snippets. \n\n## Features:\n- **Markdown Support**: Write formatted notes.\n- **AI Power**: Use the Gemini AI button to generate code automatically.\n- **Syntax Highlighting**: Code blocks look great.\n\n## Example Code\n\n\`\`\`javascript\nconsole.log("Hello, World!");\nconst add = (a, b) => a + b;\n\`\`\`\n\nStart by clicking "New Snippet" on the left!`,
            createdAt: Date.now(),
            updatedAt: Date.now(),
            language: 'markdown'
        };
        setNotes([initialNote]);
        setActiveNoteId(initialNote.id);
    }
  }, []);

  // Save notes to local storage whenever they change
  useEffect(() => {
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(notes));
  }, [notes]);

  const handleAddNote = () => {
    const newNote: Note = {
      id: crypto.randomUUID(),
      title: '',
      content: '',
      createdAt: Date.now(),
      updatedAt: Date.now(),
      language: 'markdown',
    };
    setNotes([newNote, ...notes]);
    setActiveNoteId(newNote.id);
    // On mobile we might want to close sidebar here, but sticking to desktop-first layout for now
  };

  const handleDeleteNote = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (confirm("Are you sure you want to delete this snippet?")) {
        const newNotes = notes.filter((note) => note.id !== id);
        setNotes(newNotes);
        if (activeNoteId === id) {
        setActiveNoteId(null);
        }
    }
  };

  const handleUpdateNote = (updatedNote: Note) => {
    const updatedNotes = notes.map((note) =>
      note.id === updatedNote.id ? updatedNote : note
    );
    // Sort by updated time? Optional. Let's keep manual order or stable order for now to avoid jumping.
    // If we want to bump to top:
    // const otherNotes = notes.filter(n => n.id !== updatedNote.id);
    // setNotes([updatedNote, ...otherNotes]);
    
    // Simple update in place:
    setNotes(updatedNotes);
  };

  const activeNote = notes.find((note) => note.id === activeNoteId);

  return (
    <div className="flex h-screen w-full bg-slate-950 text-slate-200 overflow-hidden font-sans selection:bg-blue-500/30">
        
      {/* Sidebar */}
      <div className={`${isSidebarOpen ? 'block' : 'hidden'} md:block h-full`}>
          <Sidebar
            notes={notes}
            activeNoteId={activeNoteId}
            onSelectNote={setActiveNoteId}
            onAddNote={handleAddNote}
            onDeleteNote={handleDeleteNote}
            searchTerm={searchTerm}
            onSearchChange={setSearchTerm}
          />
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col h-full overflow-hidden relative">
        {activeNote ? (
          <Editor note={activeNote} onUpdateNote={handleUpdateNote} />
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center text-slate-500 p-8 text-center">
            <div className="w-24 h-24 bg-slate-900 rounded-full flex items-center justify-center mb-6 shadow-2xl shadow-blue-900/10">
                <Code2 className="w-12 h-12 text-blue-500 opacity-80" />
            </div>
            <h2 className="text-2xl font-bold text-slate-200 mb-2">Select a snippet to view</h2>
            <p className="max-w-md">
              Choose a note from the sidebar or create a new one to start coding.
              <br/>
              <span className="text-slate-600 text-sm mt-4 block">Pro Tip: Use the AI button to generate snippets instantly.</span>
            </p>
            <button 
                onClick={handleAddNote}
                className="mt-8 bg-blue-600 hover:bg-blue-500 text-white px-6 py-3 rounded-lg font-medium transition-all"
            >
                Create New Snippet
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default App;
