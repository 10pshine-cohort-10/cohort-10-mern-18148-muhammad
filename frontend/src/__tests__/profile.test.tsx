import { screen, waitFor } from '@testing-library/react';
import toast from 'react-hot-toast';
import * as usersApi from '../api/users.api';
import ProfilePage from '../pages/ProfilePage';
import { apiError, user } from '../testUtils/fixtures';
import { renderWithAuth } from '../testUtils/render';

jest.mock('../api/users.api', () => ({ getStats: jest.fn(), updateProfile: jest.fn() }));
jest.mock('react-hot-toast', () => ({
  __esModule: true,
  default: { success: jest.fn(), error: jest.fn() },
}));

const getStats = jest.mocked(usersApi.getStats);
const updateProfile = jest.mocked(usersApi.updateProfile);

beforeEach(() => {
  getStats.mockResolvedValue({ totalNotes: 7, lastUpdated: null });
});

describe('ProfilePage', () => {
  it('shows user details and statistics', async () => {
    renderWithAuth(<ProfilePage />);

    expect(screen.getByText(user.email)).toBeInTheDocument();
    expect(screen.getByText('15 January 2026')).toBeInTheDocument();
    expect(await screen.findByText('7')).toBeInTheDocument();
  });

  it('says when statistics cannot be loaded', async () => {
    getStats.mockRejectedValue(apiError(500, 'x'));
    renderWithAuth(<ProfilePage />);

    expect(await screen.findByText('Could not load note details.')).toBeInTheDocument();
  });

  it('logs out', async () => {
    const { actions, auth } = renderWithAuth(<ProfilePage />);

    await actions.click(screen.getByRole('button', { name: 'Log out' }));

    expect(auth.logout).toHaveBeenCalled();
  });

  it('updates the name', async () => {
    updateProfile.mockResolvedValue({ ...user, name: 'Sara Khan' });
    const { actions, auth } = renderWithAuth(<ProfilePage />);

    await actions.clear(screen.getByLabelText('Name'));
    await actions.type(screen.getByLabelText('Name'), 'Sara Khan');
    await actions.click(screen.getByRole('button', { name: 'Save name' }));

    await waitFor(() => expect(toast.success).toHaveBeenCalledWith('Name updated'));
    expect(auth.updateUser).toHaveBeenCalledWith(expect.objectContaining({ name: 'Sara Khan' }));
  });

  it('rejects a short name', async () => {
    const { actions } = renderWithAuth(<ProfilePage />);

    await actions.clear(screen.getByLabelText('Name'));
    await actions.type(screen.getByLabelText('Name'), 'A');
    await actions.click(screen.getByRole('button', { name: 'Save name' }));

    expect(screen.getByText('Name must be at least 2 characters')).toBeInTheDocument();
    expect(updateProfile).not.toHaveBeenCalled();
  });
});
