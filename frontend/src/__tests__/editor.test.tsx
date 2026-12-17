import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useEditor } from '@tiptap/react';
import RichTextEditor from '../components/editor/RichTextEditor';

// These tests check our buttons and callbacks. TipTap itself is replaced by a fake.
jest.mock('@tiptap/react', () => ({
  useEditor: jest.fn(),
  useEditorState: ({
    editor,
    selector,
  }: {
    editor: unknown;
    selector: (state: { editor: unknown }) => unknown;
  }) => selector({ editor }),
  EditorContent: () => null,
}));
jest.mock('@tiptap/starter-kit', () => ({
  __esModule: true,
  default: { configure: () => ({}) },
}));

type EditorCallback = (arg: { editor: unknown }) => void;

let commands: string[];
let options: { onCreate: EditorCallback; onUpdate: EditorCallback };
const onReady = jest.fn();
const onChange = jest.fn();

const chain: object = new Proxy(
  {},
  {
    get: (_target, name) => () => {
      commands.push(String(name));
      return chain;
    },
  }
);
const fakeEditor = {
  isEmpty: false,
  state: { selection: { empty: true } },
  getHTML: () => '<p>Hi</p>',
  getAttributes: () => ({}),
  isActive: () => false,
  can: () => ({ undo: () => true, redo: () => true }),
  chain: () => chain,
};

beforeEach(() => {
  commands = [];
  (useEditor as unknown as jest.Mock).mockImplementation((config: typeof options) => {
    options = config;
    return fakeEditor;
  });
});

const setup = () => {
  render(<RichTextEditor initialContent="" onReady={onReady} onChange={onChange} />);
  return userEvent.setup();
};

describe('RichTextEditor', () => {
  it('reports the content, and reports an empty editor as ""', () => {
    setup();

    options.onCreate({ editor: fakeEditor });
    options.onUpdate({ editor: { ...fakeEditor, isEmpty: true } });

    expect(onReady).toHaveBeenCalledWith('<p>Hi</p>');
    expect(onChange).toHaveBeenCalledWith('');
  });

  it.each([
    ['Bold', 'toggleBold'],
    ['Italic', 'toggleItalic'],
    ['Underline', 'toggleUnderline'],
    ['Strikethrough', 'toggleStrike'],
    ['Heading 1', 'toggleHeading'],
    ['Heading 2', 'toggleHeading'],
    ['Bullet list', 'toggleBulletList'],
    ['Numbered list', 'toggleOrderedList'],
    ['Quote', 'toggleBlockquote'],
    ['Code block', 'toggleCodeBlock'],
    ['Undo', 'undo'],
    ['Redo', 'redo'],
  ])('%s runs %s', async (label, command) => {
    const actions = setup();

    await actions.click(screen.getByRole('button', { name: label }));

    expect(commands).toContain(command);
  });

  it('adds a safe link and rejects an unsafe one', async () => {
    const actions = setup();
    await actions.click(screen.getByRole('button', { name: 'Link' }));

    await actions.type(screen.getByLabelText('Address'), 'javascript:alert(1)');
    await actions.click(screen.getByRole('button', { name: 'Apply' }));
    expect(screen.getByText(/Enter a web address/)).toBeInTheDocument();

    await actions.clear(screen.getByLabelText('Address'));
    await actions.type(screen.getByLabelText('Address'), 'example.com');
    await actions.click(screen.getByRole('button', { name: 'Apply' }));
    expect(commands).toContain('insertContent');
  });
});
