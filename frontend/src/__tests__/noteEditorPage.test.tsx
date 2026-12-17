import { screen, waitFor, within } from '@testing-library/react';
import type { UserEvent } from '@testing-library/user-event';
import toast from 'react-hot-toast';
import * as notesApi from '../api/notes.api';
import * as authApi from '../api/auth.api';
import { apiError, note, page, user } from '../testUtils/fixtures';
import { renderApp } from '../testUtils/render';

jest.mock('../api/auth.api', () => ({ refresh: jest.fn(), me: jest.fn() }));
jest.mock('../api/notes.api', () => ({
  getNotes: jest.fn(),
  getNote: jest.fn(),
  createNote: jest.fn(),
  updateNote: jest.fn(),
}));
jest.mock('../components/editor/RichTextEditor', () =>
  jest.requireActual('../testUtils/MockEditor')
);
jest.mock('react-hot-toast', () => ({
  __esModule: true,
  default: { success: jest.fn(), error: jest.fn() },
}));

const refresh = jest.mocked(authApi.refresh);
const me = jest.mocked(authApi.me);
const getNotes = jest.mocked(notesApi.getNotes);
const getNote = jest.mocked(notesApi.getNote);
const createNote = jest.mocked(notesApi.createNote);
const updateNote = jest.mocked(notesApi.updateNote);

beforeEach(() => {
  refresh.mockResolvedValue('token');
  me.mockResolvedValue(user);
  getNotes.mockResolvedValue(page([]));
});

const open = async (url: string) => {
  const view = renderApp(url);
  await screen.findByLabelText('Title');
  return view;
};
const click = (actions: UserEvent, name: string) =>
  actions.click(screen.getByRole('button', { name }));

describe('NoteEditorPage', () => {
  it('starts empty and requires a title', async () => {
    const { actions } = await open('/notes/new');
    expect(screen.getByLabelText('Title')).toHaveValue('');

    await click(actions, 'Save');

    expect(screen.getByText('Title is required')).toBeInTheDocument();
    expect(createNote).not.toHaveBeenCalled();
  });

  it('creates a note and returns to the dashboard', async () => {
    createNote.mockResolvedValue(note());
    const { actions, router } = await open('/notes/new');

    await actions.type(screen.getByLabelText('Title'), 'Shopping');
    await actions.type(screen.getByLabelText('Note content'), 'Milk');
    await click(actions, 'Save');

    await waitFor(() => expect(router.state.location.pathname).toBe('/'));
    expect(createNote).toHaveBeenCalledWith({ title: 'Shopping', content: 'Milk' });
  });

  it('loads an existing note and saves with Ctrl+S', async () => {
    getNote.mockResolvedValue(note());
    updateNote.mockResolvedValue(note());
    const { actions, router } = await open('/notes/1');
    expect(screen.getByLabelText('Title')).toHaveValue('Shopping');

    await actions.keyboard('{Control>}s{/Control}');

    await waitFor(() => expect(router.state.location.pathname).toBe('/'));
    expect(updateNote).toHaveBeenCalledWith(1, expect.objectContaining({ title: 'Shopping' }));
  });

  it('stays on the page when saving fails', async () => {
    createNote.mockRejectedValue(apiError(500, 'Save failed'));
    const { actions, router } = await open('/notes/new');

    await actions.type(screen.getByLabelText('Title'), 'Shopping');
    await click(actions, 'Save');

    await waitFor(() => expect(toast.error).toHaveBeenCalledWith('Save failed'));
    expect(router.state.location.pathname).toBe('/notes/new');
  });

  it('asks before discarding changes', async () => {
    const { actions, router } = await open('/notes/new');
    await actions.type(screen.getByLabelText('Title'), 'Draft');

    await click(actions, 'Cancel');
    let dialog = await screen.findByRole('dialog');
    await actions.click(within(dialog).getByRole('button', { name: 'Cancel' }));
    expect(router.state.location.pathname).toBe('/notes/new');

    await click(actions, 'Cancel');
    dialog = await screen.findByRole('dialog');
    await actions.click(within(dialog).getByRole('button', { name: 'Discard' }));
    await waitFor(() => expect(router.state.location.pathname).toBe('/'));
  });

  it('says when a note is not found', async () => {
    getNote.mockRejectedValue(apiError(404, 'Note not found'));
    renderApp('/notes/999');

    expect(await screen.findByText('Note not found')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Back to notes' })).toBeInTheDocument();
  });
});
