import { act, screen, waitFor } from '@testing-library/react';
import type { UserEvent } from '@testing-library/user-event';
import toast from 'react-hot-toast';
import * as authApi from '../api/auth.api';
import * as notesApi from '../api/notes.api';
import { notifySessionExpired } from '../api/tokenStore';
import { apiError, page, user } from '../testUtils/fixtures';
import { renderApp } from '../testUtils/render';

jest.mock('../api/auth.api', () => ({
  refresh: jest.fn(),
  me: jest.fn(),
  login: jest.fn(),
  signup: jest.fn(),
  logout: jest.fn(),
}));
jest.mock('../api/notes.api', () => ({ getNotes: jest.fn(), deleteNote: jest.fn() }));
jest.mock('react-hot-toast', () => ({
  __esModule: true,
  default: { success: jest.fn(), error: jest.fn() },
}));

const refresh = jest.mocked(authApi.refresh);
const me = jest.mocked(authApi.me);
const login = jest.mocked(authApi.login);
const signup = jest.mocked(authApi.signup);
const logout = jest.mocked(authApi.logout);
const getNotes = jest.mocked(notesApi.getNotes);

const loggedOut = () => {
  refresh.mockRejectedValue(apiError(401, 'No session'));
};
const loggedIn = () => {
  refresh.mockResolvedValue('token');
  me.mockResolvedValue(user);
};
const heading = (name: string | RegExp) => screen.findByRole('heading', { name });

// The dashboard greets the user by time of day, e.g. "Good morning, Ali Raza".
const DASHBOARD_HEADING = /^good (morning|afternoon|evening),/i;

beforeEach(() => {
  getNotes.mockResolvedValue(page([]));
});

describe('route protection and session', () => {
  it('redirects a logged-out user to the login page', async () => {
    loggedOut();
    const { router } = renderApp('/profile');

    expect(await heading('Log in')).toBeInTheDocument();
    expect(router.state.location.pathname).toBe('/login');
    expect(toast.error).not.toHaveBeenCalled();
  });

  it('restores the session on load and keeps logged-in users away from /login', async () => {
    loggedIn();
    const { router } = renderApp('/login');

    expect(await heading(DASHBOARD_HEADING)).toBeInTheDocument();
    expect(router.state.location.pathname).toBe('/');
  });

  it('returns to the login page when the session expires', async () => {
    loggedIn();
    renderApp('/');
    await heading(DASHBOARD_HEADING);

    // The listener updates React state, so it must run inside act().
    act(() => notifySessionExpired());

    expect(await heading('Log in')).toBeInTheDocument();
  });

  it('logs out from the header menu', async () => {
    loggedIn();
    logout.mockResolvedValue(undefined);
    const { actions } = renderApp('/');
    await heading(DASHBOARD_HEADING);

    await actions.click(screen.getByRole('button', { name: 'Account menu' }));
    expect(screen.getByText('ali@example.com')).toBeInTheDocument();
    await actions.click(screen.getByRole('button', { name: 'Log out' }));

    expect(await heading('Log in')).toBeInTheDocument();
    expect(logout).toHaveBeenCalled();
  });
});

describe('LoginPage', () => {
  beforeEach(() => {
    loggedOut();
  });

  const fill = async (actions: UserEvent) => {
    await actions.type(screen.getByLabelText('Email'), 'ali@example.com');
    await actions.type(screen.getByLabelText('Password'), 'secret123');
    await actions.click(screen.getByRole('button', { name: 'Log in' }));
  };

  it('shows validation errors without calling the API', async () => {
    const { actions } = renderApp('/login');
    await heading('Log in');

    await actions.click(screen.getByRole('button', { name: 'Log in' }));

    expect(await screen.findByText('Email is required')).toBeInTheDocument();
    expect(screen.getByText('Password is required')).toBeInTheDocument();
    expect(login).not.toHaveBeenCalled();
  });

  it('logs in and redirects to the dashboard', async () => {
    login.mockResolvedValue({ user, accessToken: 'token' });
    const { actions } = renderApp('/login');
    await heading('Log in');

    await fill(actions);

    expect(await heading(DASHBOARD_HEADING)).toBeInTheDocument();
    expect(login).toHaveBeenCalledWith({ email: 'ali@example.com', password: 'secret123' });
  });

  it('shows the server error', async () => {
    login.mockRejectedValue(apiError(401, 'Invalid email or password'));
    const { actions } = renderApp('/login');
    await heading('Log in');

    await fill(actions);

    expect(await screen.findByRole('alert')).toHaveTextContent('Invalid email or password');
  });

  it('can show the password', async () => {
    const { actions } = renderApp('/login');
    await heading('Log in');

    await actions.click(screen.getByRole('button', { name: 'Show password' }));

    expect(screen.getByLabelText('Password')).toHaveAttribute('type', 'text');
  });
});

describe('SignupPage', () => {
  beforeEach(() => {
    loggedOut();
  });

  const fill = async (actions: UserEvent, confirm = 'secret123') => {
    await actions.type(screen.getByLabelText('Name'), 'Ali Raza');
    await actions.type(screen.getByLabelText('Email'), 'ali@example.com');
    await actions.type(screen.getByLabelText('Password'), 'secret123');
    await actions.type(screen.getByLabelText('Confirm password'), confirm);
    await actions.click(screen.getByRole('button', { name: 'Create account' }));
  };

  it('rejects passwords that do not match', async () => {
    const { actions } = renderApp('/signup');
    await heading('Sign up');

    await fill(actions, 'secret124');

    expect(await screen.findByText('Passwords do not match')).toBeInTheDocument();
    expect(signup).not.toHaveBeenCalled();
  });

  it('signs up and redirects', async () => {
    signup.mockResolvedValue({ user, accessToken: 'token' });
    const { actions } = renderApp('/signup');
    await heading('Sign up');

    await fill(actions);

    expect(await heading(DASHBOARD_HEADING)).toBeInTheDocument();
  });

  it('shows a duplicate email under the field', async () => {
    signup.mockRejectedValue(apiError(409, 'Email is already registered'));
    const { actions } = renderApp('/signup');
    await heading('Sign up');

    await fill(actions);

    await waitFor(() =>
      expect(screen.getByLabelText('Email')).toHaveAttribute('aria-invalid', 'true')
    );
    expect(screen.getByRole('alert')).toHaveTextContent('Email is already registered');
  });
});
