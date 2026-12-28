const db = require('../db/connection');

const create = ({ userId, tokenHash, expiresAt }) =>
  db('refresh_tokens').insert({ user_id: userId, token_hash: tokenHash, expires_at: expiresAt });

const findByHash = (tokenHash) => db('refresh_tokens').where({ token_hash: tokenHash }).first();

/** Revokes one token, only if it belongs to the given user. Returns the number of rows changed. */
const revoke = ({ userId, tokenHash }) =>
  db('refresh_tokens')
    .where({ user_id: userId, token_hash: tokenHash })
    .whereNull('revoked_at')
    .update({ revoked_at: db.fn.now() });

module.exports = { create, findByHash, revoke };
