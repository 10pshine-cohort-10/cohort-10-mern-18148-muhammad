import { screen, waitFor, within } from '@testing-library/react';
import type { UserEvent } from '@testing-library/user-event';
import toast from 'react-hot-toast';
import * as notesApi from '../api/notes.api';
import NoteCard from '../components/notes/NoteCard';
import DashboardPage from '../pages/DashboardPage';
import NotesPage from '../pages/NotesPage';
import { apiError, note, page } from '../testUtils/fixtures';
import { renderWithAuth } from '../testUtils/render';

jest.mock('../api/notes.api', () => ({ getNotes: jest.fn(), deleteNote: jest.fn() }));
jest.mock('react-hot-toast', () => ({
  __esModule: true,
  default: { success: jest.fn(), error: jest.fn() },
}));

const getNotes = jest.mocked(notesApi.getNotes);
const deleteNote = jest.mocked(notesApi.deleteNote);

// The notes table renders a mobile card list and a desktop table together,
// so the same link or button can appear twice. Use the first match.
// In the table the title link is labelled "Edit <title>".
const editLink = async () => (await screen.findAllByRole('link', { name: 'Edit Shopping' }))[0];

const confirmDelete = async (actions: UserEvent) => {
  const buttons = await screen.findAllByRole('button', { name: 'Delete Shopping' });
  await actions.click(buttons[0]);
  const dialog = screen.getByRole('dialog');
  await actions.click(within(dialog).getByRole('button', { name: 'Delete' }));
};

describe('NoteCard', () => {
  it('shows the title and a plain-text preview, and reports delete', async () => {
    const onDelete = jest.fn();
    const item = note();
    const { actions } = renderWithAuth(<NoteCard note={item} onDelete={onDelete} />);

    expect(screen.getByRole('link', { name: 'Shopping' })).toHaveAttribute('href', '/notes/1');
    expect(screen.getByText('Milk and eggs')).toBeInTheDocument();
    await actions.click(screen.getByRole('button', { name: 'Delete Shopping' }));
    expect(onDelete).toHaveBeenCalledWith(item);
  });
});

describe('DashboardPage', () => {
  it('shows a skeleton, then the greeting and the note count', async () => {
    getNotes.mockResolvedValue(page([note()]));
    renderWithAuth(<DashboardPage />);

    expect(screen.getByRole('status')).toHaveTextContent('Loading your notes');
    expect(
      await screen.findByRole('heading', { name: /^good (morning|afternoon|evening),/i })
    ).toBeInTheDocument();
    expect(await screen.findByText(/You have 1 note/)).toBeInTheDocument();
  });

  it('shows zero notes for a new user', async () => {
    getNotes.mockResolvedValue(page([]));
    renderWithAuth(<DashboardPage />);

    expect(await screen.findByText(/You have 0 notes/)).toBeInTheDocument();
  });

  it('shows an error and can retry', async () => {
    getNotes.mockRejectedValueOnce(apiError(500, 'Server error')).mockResolvedValue(page([note()]));
    const { actions } = renderWithAuth(<DashboardPage />);

    await actions.click(await screen.findByRole('button', { name: 'Retry' }));

    expect(await screen.findByText(/You have 1 note/)).toBeInTheDocument();
  });
});

describe('NotesPage', () => {
  it('shows a skeleton, then the notes', async () => {
    getNotes.mockResolvedValue(page([note()]));
    renderWithAuth(<NotesPage />);

    expect(screen.getByRole('status')).toHaveTextContent('Loading your notes');
    expect(await editLink()).toBeInTheDocument();
  });

  it('shows the empty state', async () => {
    getNotes.mockResolvedValue(page([]));
    renderWithAuth(<NotesPage />);

    expect(await screen.findByText('No notes yet')).toBeInTheDocument();
  });

  it('shows an error and can retry', async () => {
    getNotes.mockRejectedValueOnce(apiError(500, 'Server error')).mockResolvedValue(page([note()]));
    const { actions } = renderWithAuth(<NotesPage />);

    await actions.click(await screen.findByRole('button', { name: 'Retry' }));

    expect(await editLink()).toBeInTheDocument();
  });

  it('asks before deleting, then removes the note', async () => {
    getNotes.mockResolvedValueOnce(page([note()])).mockResolvedValue(page([]));
    deleteNote.mockResolvedValue(undefined);
    const { actions } = renderWithAuth(<NotesPage />);

    await confirmDelete(actions);

    expect(await screen.findByText('No notes yet')).toBeInTheDocument();
    expect(deleteNote).toHaveBeenCalledWith(1);
    expect(toast.success).toHaveBeenCalledWith('Note deleted');
  });

  it('keeps the note when deleting fails', async () => {
    getNotes.mockResolvedValue(page([note()]));
    deleteNote.mockRejectedValue(apiError(500, 'Delete failed'));
    const { actions } = renderWithAuth(<NotesPage />);

    await confirmDelete(actions);

    await waitFor(() => expect(toast.error).toHaveBeenCalledWith('Delete failed'));
    expect(await editLink()).toBeInTheDocument();
  });

  it('moves between pages', async () => {
    getNotes.mockResolvedValue(page([note()], { total: 10, totalPages: 2 }));
    const { actions, router } = renderWithAuth(<NotesPage />);

    await actions.click(await screen.findByRole('button', { name: 'Next' }));

    expect(router.state.location.search).toBe('?page=2');
    await waitFor(() =>
      expect(getNotes).toHaveBeenLastCalledWith(expect.objectContaining({ page: 2 }))
    );
  });
});
