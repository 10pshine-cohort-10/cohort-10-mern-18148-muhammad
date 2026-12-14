import { act, render, renderHook } from '@testing-library/react';
import type { ReactNode } from 'react';
import type { Socket } from 'socket.io-client';
import { refreshAccessToken } from '../api/client';
import { AuthContext, type AuthContextValue } from '../context/authContextObject';
import { SocketProvider } from '../context/SocketContext';
import { SocketContext } from '../context/socketContextObject';
import { useNoteChangedElsewhere } from '../hooks/useNoteChangedElsewhere';
import { useSocketEvent } from '../hooks/useSocket';
import { FakeSocket } from '../testUtils/fakeSocket';
import { user } from '../testUtils/fixtures';

// Created in beforeEach: `resetMocks: true` wipes mock implementations before every test.
let mockSocket: FakeSocket;
jest.mock('../api/socket', () => ({ getSocket: () => mockSocket }));
jest.mock('../api/client', () => ({ refreshAccessToken: jest.fn() }));

const refresh = jest.mocked(refreshAccessToken);

const withSocket = ({ children }: { children: ReactNode }) => (
  <SocketContext.Provider value={{ socket: mockSocket as unknown as Socket }}>
    {children}
  </SocketContext.Provider>
);

const authValue = (current: AuthContextValue['user']): AuthContextValue => ({
  user: current,
  loading: false,
  loggedOut: false,
  login: jest.fn(),
  signup: jest.fn(),
  logout: jest.fn(),
  updateUser: jest.fn(),
});

const providerTree = (current: AuthContextValue['user']) => (
  <AuthContext.Provider value={authValue(current)}>
    <SocketProvider>
      <div />
    </SocketProvider>
  </AuthContext.Provider>
);

beforeEach(() => {
  mockSocket = new FakeSocket();
});

describe('useSocketEvent', () => {
  it('calls the newest handler for each event and stops after unmount', () => {
    const first = jest.fn();
    const second = jest.fn();
    const { rerender, unmount } = renderHook(
      ({ handler }) => useSocketEvent('note:created', handler),
      {
        wrapper: withSocket,
        initialProps: { handler: first },
      }
    );

    rerender({ handler: second });
    act(() => mockSocket.trigger('note:created', { id: 1 }));

    expect(first).not.toHaveBeenCalled();
    expect(second).toHaveBeenCalledWith({ id: 1 });
    expect(mockSocket.on).toHaveBeenCalledTimes(1); // a new handler does not subscribe again

    unmount();
    expect(mockSocket.listenerCount('note:created')).toBe(0);
  });

  it('does nothing without a socket', () => {
    expect(() => renderHook(() => useSocketEvent('note:created', jest.fn()))).not.toThrow();
  });
});

describe('useNoteChangedElsewhere', () => {
  const setup = (noteId: number | undefined, isIdle?: () => boolean) =>
    renderHook(() => useNoteChangedElsewhere(noteId, isIdle), { wrapper: withSocket });

  it('reports an update of the open note', () => {
    const { result } = setup(5);

    act(() => mockSocket.trigger('note:updated', { id: 5 }));

    expect(result.current).toBe('updated');
  });

  it('ignores other notes and a new, unsaved note', () => {
    const open = setup(5);
    const fresh = setup(undefined);

    act(() => mockSocket.trigger('note:updated', { id: 6 }));

    expect(open.result.current).toBeNull();
    expect(fresh.result.current).toBeNull();
  });

  it('ignores the echo of its own save', () => {
    const { result } = setup(5, () => false);

    act(() => mockSocket.trigger('note:updated', { id: 5 }));

    expect(result.current).toBeNull();
  });

  it('keeps "deleted" when an update arrives afterwards', () => {
    const { result } = setup(5);

    act(() => mockSocket.trigger('note:deleted', { id: 5 }));
    act(() => mockSocket.trigger('note:updated', { id: 5 }));

    expect(result.current).toBe('deleted');
  });
});

describe('SocketProvider', () => {
  it('connects after login and disconnects on logout', () => {
    const { rerender, unmount } = render(providerTree(user));
    expect(mockSocket.connect).toHaveBeenCalledTimes(1);

    rerender(providerTree(null));
    expect(mockSocket.disconnect).toHaveBeenCalledTimes(1);

    unmount();
  });

  it('does not connect while logged out', () => {
    render(providerTree(null));

    expect(mockSocket.connect).not.toHaveBeenCalled();
  });

  it('gets a new access token and reconnects once when the token is refused', async () => {
    refresh.mockResolvedValue('new-token');
    render(providerTree(user));

    await act(async () => {
      mockSocket.trigger('connect_error', new Error('Unauthorized'));
    });
    expect(refresh).toHaveBeenCalledTimes(1);
    expect(mockSocket.connect).toHaveBeenCalledTimes(2);

    // Refused again right away: no endless loop.
    await act(async () => {
      mockSocket.trigger('connect_error', new Error('Unauthorized'));
    });
    expect(refresh).toHaveBeenCalledTimes(1);
  });

  it('leaves other connection errors to Socket.IO', async () => {
    render(providerTree(user));

    await act(async () => {
      mockSocket.trigger('connect_error', new Error('xhr poll error'));
    });

    expect(refresh).not.toHaveBeenCalled();
  });
});
