export interface Note {
  id: string;
  title: string;
  content: string;
  createdAt: number;
  updatedAt: number;
  language: string; // e.g., 'javascript', 'python', 'markdown'
}

export type ViewMode = 'edit' | 'preview' | 'split';
