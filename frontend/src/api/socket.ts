import { io, type Socket } from 'socket.io-client';
import { getAccessToken } from './tokenStore';

const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
// The REST API lives under /api, Socket.IO on the same host without that path.
const socketUrl = new URL(apiUrl, window.location.origin).origin;

let socket: Socket | null = null;

/**
 * The one socket of the app. It is created once and does not connect by itself:
 * SocketProvider connects it after login and disconnects it on logout.
 * `auth` is a function, so every (re)connect sends the newest access token.
 */
export const getSocket = (): Socket => {
  socket ??= io(socketUrl, {
    autoConnect: false,
    withCredentials: true,
    auth: (callback) => callback({ token: getAccessToken() }),
  });
  return socket;
};
