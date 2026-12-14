import { createContext } from 'react';
import type { Socket } from 'socket.io-client';

export interface SocketContextValue {
  /** The shared socket while a user is logged in, otherwise null. */
  socket: Socket | null;
}

// Kept apart from SocketContext.tsx so that file exports only a component (keeps hot reload working).
export const SocketContext = createContext<SocketContextValue>({ socket: null });
