import type { ReactElement } from 'react';
import { render } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createMemoryRouter, RouterProvider } from 'react-router-dom';
import { AuthContext, type AuthContextValue } from '../context/authContextObject';
import { AuthProvider } from '../context/AuthContext';
import AppRoutes from '../routes/AppRoutes';
import { user } from './fixtures';

const renderAt = (element: ReactElement, url: string) => {
  const router = createMemoryRouter([{ path: '*', element }], { initialEntries: [url] });
  return {
    router,
    actions: userEvent.setup(),
    ...render(<RouterProvider router={router} />),
  };
};

/** The whole app with the real AuthProvider. Mock the api modules in the test. */
export const renderApp = (url = '/') =>
  renderAt(
    <AuthProvider>
      <AppRoutes />
    </AuthProvider>,
    url
  );

interface RenderWithAuthOptions {
  url?: string;
  auth?: Partial<AuthContextValue>;
}

/** One component with a fake auth state. */
export const renderWithAuth = (
  element: ReactElement,
  { url = '/', auth = {} }: RenderWithAuthOptions = {}
) => {
  const value: AuthContextValue = {
    user,
    loading: false,
    loggedOut: false,
    login: jest.fn(),
    signup: jest.fn(),
    logout: jest.fn(),
    updateUser: jest.fn(),
    ...auth,
  };
  return {
    auth: value,
    ...renderAt(<AuthContext.Provider value={value}>{element}</AuthContext.Provider>, url),
  };
};
