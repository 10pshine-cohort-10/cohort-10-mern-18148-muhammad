import { useContext, useEffect, useRef } from 'react';
import { SocketContext } from '../context/socketContextObject';

/** The shared socket, or null when nobody is logged in (or no provider is around). */
export const useSocket = () => useContext(SocketContext).socket;

/**
 * Calls `handler` for every `event` from the server while the component is mounted.
 * It does nothing without a socket, so screens still work in tests and when logged out.
 */
export const useSocketEvent = <T = unknown>(event: string, handler: (payload: T) => void) => {
  const socket = useSocket();
  const handlerRef = useRef(handler);

  useEffect(() => {
    handlerRef.current = handler;
  });

  useEffect(() => {
    if (!socket) return undefined;
    const listener = (payload: T) => handlerRef.current(payload);
    socket.on(event, listener);
    return () => {
      socket.off(event, listener);
    };
  }, [socket, event]);
};
