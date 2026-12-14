import { useEffect } from 'react';

interface MockEditorProps {
  initialContent: string;
  onReady: (content: string) => void;
  onChange: (content: string) => void;
}

// TipTap needs a real browser layout engine, so page tests use a plain textarea instead.
export default function MockEditor({ initialContent, onReady, onChange }: MockEditorProps) {
  useEffect(() => onReady(initialContent), [initialContent, onReady]);
  return (
    <textarea
      aria-label="Note content"
      defaultValue={initialContent}
      onChange={(event) => onChange(event.target.value)}
    />
  );
}
