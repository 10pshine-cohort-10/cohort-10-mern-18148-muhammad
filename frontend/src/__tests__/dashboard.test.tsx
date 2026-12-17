import { screen, waitFor, within } from '@testing-library/react';
import type { UserEvent } from '@testing-library/user-event';
import toast from 'react-hot-toast';
import * as notesApi from '../api/notes.api';
import NoteCard from '../components/notes/NoteCard';
import DashboardPage from '../pages/DashboardPage';
import { apiError, note, page } from '../testUtils/fixtures';
import { renderWithAuth } from '../testUtils/render';

jest.mock('../api/notes.api', () => ({ getNotes: jest.fn(), deleteNote: jest.fn() }));
jest.mock('react-hot-toast', () => ({
  __esModule: true,
  default: { success: jest.fn(), error: jest.fn() },
}));

const getNotes = jest.mocked(notesApi.getNotes);
const deleteNote = jest.mocked(notesApi.deleteNote);

const confirmDelete = async (actions: UserEvent) => {
  await actions.click(await screen.findByRole('button', { name: 'Delete Shopping' }));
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
  it('shows a skeleton, then the notes', async () => {
    getNotes.mockResolvedValue(page([note()]));
    renderWithAuth(<DashboardPage />);

    expect(screen.getByRole('status')).toHaveTextContent('Loading your notes');
    expect(await screen.findByRole('link', { name: 'Shopping' })).toBeInTheDocument();
    expect(screen.getByText(/You have 1 note\./)).toBeInTheDocument();
  });

  it('shows the empty state and the create link', async () => {
    getNotes.mockResolvedValue(page([]));
    const { actions, router } = renderWithAuth(<DashboardPage />);

    expect(await screen.findByText('No notes yet')).toBeInTheDocument();
    await actions.click(screen.getByRole('link', { name: 'Create Note' }));
    expect(router.state.location.pathname).toBe('/notes/new');
  });

  it('shows an error and can retry', async () => {
    getNotes.mockRejectedValueOnce(apiError(500, 'Server error')).mockResolvedValue(page([note()]));
    const { actions } = renderWithAuth(<DashboardPage />);

    await actions.click(await screen.findByRole('button', { name: 'Retry' }));

    expect(await screen.findByRole('link', { name: 'Shopping' })).toBeInTheDocument();
  });

  it('asks before deleting, then removes the card', async () => {
    getNotes.mockResolvedValueOnce(page([note()])).mockResolvedValue(page([]));
    deleteNote.mockResolvedValue(undefined);
    const { actions } = renderWithAuth(<DashboardPage />);

    await confirmDelete(actions);

    expect(await screen.findByText('No notes yet')).toBeInTheDocument();
    expect(deleteNote).toHaveBeenCalledWith(1);
    expect(toast.success).toHaveBeenCalledWith('Note deleted');
  });

  it('keeps the note when deleting fails', async () => {
    getNotes.mockResolvedValue(page([note()]));
    deleteNote.mockRejectedValue(apiError(500, 'Delete failed'));
    const { actions } = renderWithAuth(<DashboardPage />);

    await confirmDelete(actions);

    await waitFor(() => expect(toast.error).toHaveBeenCalledWith('Delete failed'));
    expect(await screen.findByRole('link', { name: 'Shopping' })).toBeInTheDocument();
  });

  it('moves between pages', async () => {
    getNotes.mockResolvedValue(page([note()], { total: 10, totalPages: 2 }));
    const { actions, router } = renderWithAuth(<DashboardPage />);

    await actions.click(await screen.findByRole('button', { name: 'Next' }));

    expect(router.state.location.search).toBe('?page=2');
    await waitFor(() => expect(getNotes).toHaveBeenLastCalledWith({ page: 2 }));
  });
});
