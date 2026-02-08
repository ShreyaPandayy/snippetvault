import React, { useState, useEffect } from 'react';
import ReactMarkdown from 'react-markdown';
import { Sparkles, Eye, Edit3, Columns, Save, Copy, Check } from 'lucide-react';
import { Note, ViewMode } from '../types';
import { generateCodeSnippet } from '../services/geminiService';

interface EditorProps {
  note: Note;
  onUpdateNote: (updatedNote: Note) => void;
}

export const Editor: React.FC<EditorProps> = ({ note, onUpdateNote }) => {
  const [viewMode, setViewMode] = useState<ViewMode>('split');
  const [aiPrompt, setAiPrompt] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [showAiInput, setShowAiInput] = useState(false);
  const [copied, setCopied] = useState(false);

  // Reset local state when note changes
  useEffect(() => {
    setShowAiInput(false);
    setAiPrompt('');
  }, [note.id]);

  const handleTitleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    onUpdateNote({
      ...note,
      title: e.target.value,
      updatedAt: Date.now(),
    });
  };

  const handleContentChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    onUpdateNote({
      ...note,
      content: e.target.value,
      updatedAt: Date.now(),
    });
  };

  const handleAiGenerate = async () => {
    if (!aiPrompt.trim()) return;

    setIsGenerating(true);
    try {
      const generatedCode = await generateCodeSnippet(aiPrompt);
      
      const newContent = note.content 
        ? `${note.content}\n\n## AI Generated (${aiPrompt})\n${generatedCode}` 
        : `# ${aiPrompt}\n${generatedCode}`;

      onUpdateNote({
        ...note,
        content: newContent,
        updatedAt: Date.now(),
      });
      setShowAiInput(false);
      setAiPrompt('');
    } catch (error) {
      alert("Failed to generate code. Please check your API key and internet connection.");
    } finally {
      setIsGenerating(false);
    }
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(note.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="flex flex-col h-full bg-slate-950">
      {/* Header / Toolbar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between px-6 py-4 border-b border-slate-800 bg-slate-900 gap-4">
        <input
          type="text"
          value={note.title}
          onChange={handleTitleChange}
          placeholder="Snippet Title"
          className="bg-transparent text-xl md:text-2xl font-bold text-white focus:outline-none placeholder-slate-600 w-full"
        />
        
        <div className="flex items-center gap-2 self-end md:self-auto">
             <button
                onClick={copyToClipboard}
                className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors"
                title="Copy Content"
            >
                {copied ? <Check size={18} className="text-green-500" /> : <Copy size={18} />}
            </button>
            <div className="h-6 w-px bg-slate-700 mx-2"></div>
            <button
                onClick={() => setViewMode('edit')}
                className={`p-2 rounded-lg transition-colors ${viewMode === 'edit' ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-white hover:bg-slate-800'}`}
                title="Edit Only"
            >
                <Edit3 size={18} />
            </button>
            <button
                onClick={() => setViewMode('split')}
                className={`p-2 rounded-lg transition-colors hidden md:block ${viewMode === 'split' ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-white hover:bg-slate-800'}`}
                title="Split View"
            >
                <Columns size={18} />
            </button>
            <button
                onClick={() => setViewMode('preview')}
                className={`p-2 rounded-lg transition-colors ${viewMode === 'preview' ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-white hover:bg-slate-800'}`}
                title="Preview Only"
            >
                <Eye size={18} />
            </button>
        </div>
      </div>

      {/* AI Assistant Bar */}
      <div className="bg-slate-900/50 border-b border-slate-800 px-6 py-2">
         {!showAiInput ? (
             <button 
                onClick={() => setShowAiInput(true)}
                className="flex items-center gap-2 text-sm text-blue-400 hover:text-blue-300 transition-colors"
             >
                <Sparkles size={16} />
                Generate code with Gemini AI
             </button>
         ) : (
             <div className="flex gap-2 items-center w-full max-w-3xl">
                <Sparkles size={16} className="text-blue-400 shrink-0" />
                <input 
                    type="text" 
                    value={aiPrompt}
                    onChange={(e) => setAiPrompt(e.target.value)}
                    placeholder="Describe the code you need (e.g., 'React button component with Tailwind')..."
                    className="flex-1 bg-slate-950 border border-slate-700 rounded-md px-3 py-1.5 text-sm text-white focus:outline-none focus:border-blue-500"
                    onKeyDown={(e) => e.key === 'Enter' && handleAiGenerate()}
                    disabled={isGenerating}
                />
                <button
                    onClick={handleAiGenerate}
                    disabled={isGenerating || !aiPrompt.trim()}
                    className="px-3 py-1.5 bg-blue-600 hover:bg-blue-500 disabled:opacity-50 disabled:cursor-not-allowed text-white text-sm rounded-md transition-colors"
                >
                    {isGenerating ? 'Generating...' : 'Generate'}
                </button>
                <button 
                    onClick={() => setShowAiInput(false)}
                    className="text-slate-500 hover:text-slate-300 px-2"
                >
                    &times;
                </button>
             </div>
         )}
      </div>

      {/* Editor / Preview Area */}
      <div className="flex-1 flex overflow-hidden">
        {/* Input Area */}
        {(viewMode === 'edit' || viewMode === 'split') && (
          <div className={`h-full ${viewMode === 'split' ? 'w-1/2 border-r border-slate-800' : 'w-full'}`}>
            <textarea
              value={note.content}
              onChange={handleContentChange}
              placeholder="Write your note in Markdown... Use ``` for code blocks."
              className="w-full h-full bg-slate-950 text-slate-300 p-6 resize-none focus:outline-none font-mono text-sm leading-relaxed"
              spellCheck={false}
            />
          </div>
        )}

        {/* Preview Area */}
        {(viewMode === 'preview' || viewMode === 'split') && (
          <div className={`h-full overflow-y-auto bg-slate-900 ${viewMode === 'split' ? 'w-1/2' : 'w-full'}`}>
            <div className="p-8 markdown-preview max-w-4xl mx-auto">
              {note.content ? (
                 <ReactMarkdown>{note.content}</ReactMarkdown>
              ) : (
                <div className="h-full flex flex-col items-center justify-center text-slate-600 opacity-50">
                    <Eye size={48} className="mb-4" />
                    <p>Preview will appear here</p>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
