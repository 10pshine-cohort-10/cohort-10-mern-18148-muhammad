import { type Editor, EditorContent, useEditor } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import EditorToolbar from './EditorToolbar';

// TipTap v3: StarterKit already includes underline, link and undo/redo.
const extensions = [
  StarterKit.configure({
    heading: { levels: [1, 2, 3] },
    horizontalRule: false, // <hr> is not on the backend allow-list
    link: { openOnClick: false, autolink: true, defaultProtocol: 'https' },
  }),
];

// An empty editor still produces "<p></p>"; save that as no content.
const getContent = (editor: Editor) => (editor.isEmpty ? '' : editor.getHTML());

interface RichTextEditorProps {
  initialContent: string;
  onReady: (content: string) => void;
  onChange: (content: string) => void;
}

/**
 * `initialContent` is read once. `onReady` gets the editor's own version of that content
 * (the baseline for "unsaved changes"), `onChange` gets every later version.
 */
export default function RichTextEditor({ initialContent, onReady, onChange }: RichTextEditorProps) {
  const editor = useEditor({
    extensions,
    content: initialContent,
    editorProps: {
      attributes: {
        class: 'note-content min-h-64 px-4 py-3 focus:outline-none',
        role: 'textbox',
        'aria-multiline': 'true',
        'aria-label': 'Note content',
      },
    },
    onCreate: ({ editor: created }) => onReady(getContent(created)),
    onUpdate: ({ editor: updated }) => onChange(getContent(updated)),
  });

  if (!editor) return null;

  return (
    <div className="rounded-md border border-slate-300 bg-white focus-within:outline-2 focus-within:outline-brand-600">
      <EditorToolbar editor={editor} />
      <EditorContent editor={editor} />
    </div>
  );
}
