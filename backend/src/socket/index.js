const { Server } = require('socket.io');
const config = require('../config');
const logger = require('../utils/logger');
const jwtUtils = require('../utils/jwt');

/** @type {import('socket.io').Server | null} */
let io = null;

/** Every socket of one user joins the same room, so an event reaches only that user's tabs. */
const roomFor = (userId) => `user:${userId}`;

/**
 * Socket.IO middleware: the handshake must carry a valid access token in `auth.token`.
 * The user always comes from the token, never from anything the client sends later.
 */
const authenticateSocket = (socket, next) => {
  const token = socket.handshake.auth && socket.handshake.auth.token;
  if (typeof token !== 'string' || token === '') return next(new Error('Unauthorized'));

  try {
    const payload = jwtUtils.verifyAccessToken(token);
    const id = Number(payload.sub);
    if (!Number.isInteger(id)) return next(new Error('Unauthorized'));
    socket.data.user = { id, email: payload.email };
    return next();
  } catch (_err) {
    return next(new Error('Unauthorized'));
  }
};

const handleConnection = (socket) => {
  const { id: userId } = socket.data.user;
  socket.join(roomFor(userId));
  logger.info({ socketId: socket.id, userId }, 'Socket connected');

  socket.on('disconnect', (reason) => {
    logger.info({ socketId: socket.id, userId, reason }, 'Socket disconnected');
  });
};

/** Attaches Socket.IO to the HTTP server. Same origin rule as the REST API (CORS). */
const initSocket = (httpServer) => {
  io = new Server(httpServer, {
    cors: { origin: config.clientUrl, credentials: true },
  });
  io.use(authenticateSocket);
  io.on('connection', handleConnection);
  return io;
};

/**
 * Sends an event to every open tab or device of one user. Does nothing when Socket.IO is not
 * running (tests, scripts). A failure here must never break the request that caused it.
 */
const emitToUser = (userId, event, payload) => {
  if (!io) return;
  try {
    io.to(roomFor(userId)).emit(event, payload);
  } catch (err) {
    logger.warn({ err, event, userId }, 'Could not emit socket event');
  }
};

/** Disconnects all clients so that server.close() can finish during shutdown. */
const closeSocket = () => {
  if (io) io.disconnectSockets(true);
};

/** For tests: replace the Socket.IO server with a fake (or null). */
const setIo = (instance) => {
  io = instance;
};

module.exports = {
  initSocket,
  emitToUser,
  closeSocket,
  authenticateSocket,
  handleConnection,
  roomFor,
  setIo,
};
