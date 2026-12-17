import { type ChainedCommands, type Editor, useEditorState } from '@tiptap/react';
import { useState } from 'react';
import LinkDialog from './LinkDialog';

// [label, accessible name, mark or node, attributes, command]
type ButtonConfig = [
  label: string,
  name: string,
  type: string,
  attributes: Record<string, unknown> | undefined,
  command: (chain: ChainedCommands) => ChainedCommands,
];

const BUTTONS: ButtonConfig[] = [
  ['B', 'Bold', 'bold', undefined, (chain) => chain.toggleBold()],
  ['I', 'Italic', 'italic', undefined, (chain) => chain.toggleItalic()],
  ['U', 'Underline', 'underline', undefined, (chain) => chain.toggleUnderline()],
  ['S', 'Strikethrough', 'strike', undefined, (chain) => chain.toggleStrike()],
  ['H1', 'Heading 1', 'heading', { level: 1 }, (chain) => chain.toggleHeading({ level: 1 })],
  ['H2', 'Heading 2', 'heading', { level: 2 }, (chain) => chain.toggleHeading({ level: 2 })],
  ['• List', 'Bullet list', 'bulletList', undefined, (chain) => chain.toggleBulletList()],
  ['1. List', 'Numbered list', 'orderedList', undefined, (chain) => chain.toggleOrderedList()],
  ['Quote', 'Quote', 'blockquote', undefined, (chain) => chain.toggleBlockquote()],
  ['Code', 'Code block', 'codeBlock', undefined, (chain) => chain.toggleCodeBlock()],
];

interface ToolbarButtonProps {
  label: string;
  name: string;
  pressed?: boolean;
  disabled?: boolean;
  onClick: () => void;
}

function ToolbarButton({ label, name, pressed, disabled, onClick }: ToolbarButtonProps) {
  return (
    <button
      type="button"
      aria-label={name}
      aria-pressed={pressed}
      title={name}
      disabled={disabled}
      // Keeps the text selection in the editor while the button is clicked.
      onMouseDown={(event) => event.preventDefault()}
      onClick={onClick}
      className={`min-w-9 rounded px-2 py-1 text-sm font-medium disabled:opacity-40 ${
        pressed ? 'bg-brand-100 text-brand-700' : 'text-slate-700 hover:bg-slate-100'
      }`}
    >
      {label}
    </button>
  );
}

export default function EditorToolbar({ editor }: { editor: Editor }) {
  const [linkOpen, setLinkOpen] = useState(false);
  // Re-renders the toolbar when the cursor moves, so the pressed buttons stay correct.
  const state = useEditorState({
    editor,
    selector: ({ editor: current }) => ({
      active: BUTTONS.map(([, , type, attributes]) => current.isActive(type, attributes)),
      link: current.isActive('link'),
      canUndo: current.can().undo(),
      canRedo: current.can().redo(),
    }),
  });
  const chain = () => editor.chain().focus();

  const applyLink = (href: string) => {
    setLinkOpen(false);
    if (editor.state.selection.empty && !editor.isActive('link')) {
      // Nothing selected: insert the address itself as the link text.
      chain()
        .insertContent({ type: 'text', text: href, marks: [{ type: 'link', attrs: { href } }] })
        .run();
    } else {
      chain().extendMarkRange('link').setLink({ href }).run();
    }
  };

  const removeLink = () => {
    setLinkOpen(false);
    chain().extendMarkRange('link').unsetLink().run();
  };

  return (
    <div
      role="toolbar"
      aria-label="Formatting"
      className="flex flex-wrap gap-1 border-b border-slate-200 p-2"
    >
      {BUTTONS.map(([label, name, , , command], index) => (
        <ToolbarButton
          key={name}
          label={label}
          name={name}
          pressed={state.active[index]}
          onClick={() => command(chain()).run()}
        />
      ))}
      <ToolbarButton
        label="Link"
        name="Link"
        pressed={state.link}
        onClick={() => setLinkOpen(true)}
      />
      <ToolbarButton
        label="Undo"
        name="Undo"
        disabled={!state.canUndo}
        onClick={() => chain().undo().run()}
      />
      <ToolbarButton
        label="Redo"
        name="Redo"
        disabled={!state.canRedo}
        onClick={() => chain().redo().run()}
      />
      {linkOpen && (
        <LinkDialog
          initialUrl={editor.getAttributes('link').href ?? ''}
          canRemove={state.link}
          onSubmit={applyLink}
          onRemove={removeLink}
          onClose={() => setLinkOpen(false)}
        />
      )}
    </div>
  );
}
