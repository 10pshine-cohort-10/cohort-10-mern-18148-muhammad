import { type ReactNode, useEffect, useMemo } from 'react';
import { refreshAccessToken } from '../api/client';
import { getSocket } from '../api/socket';
import { useAuth } from '../hooks/useAuth';
import { SocketContext } from './socketContextObject';

/** Connects to live updates after login and disconnects on logout. Needs <AuthProvider> above it. */
export function SocketProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const userId = user?.id;
  const socket = userId === undefined ? null : getSocket();

  useEffect(() => {
    if (userId === undefined) return undefined;

    const active = getSocket();
    let retried = false;

    const handleConnect = () => {
      retried = false;
    };
    // The server refuses an expired access token. Get a new one and try once more, so a
    // reconnect after a long sleep works. Other errors are retried by Socket.IO itself.
    const handleConnectError = (error: Error) => {
      if (error.message !== 'Unauthorized' || retried) return;
      retried = true;
      refreshAccessToken()
        .then(() => active.connect())
        .catch(() => undefined); // an ended session is handled by the REST client
    };

    active.on('connect', handleConnect);
    active.on('connect_error', handleConnectError);
    active.connect();

    return () => {
      active.off('connect', handleConnect);
      active.off('connect_error', handleConnectError);
      active.disconnect();
    };
  }, [userId]);

  const value = useMemo(() => ({ socket }), [socket]);

  return <SocketContext.Provider value={value}>{children}</SocketContext.Provider>;
}
