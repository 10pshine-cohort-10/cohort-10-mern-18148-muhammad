const db = require('../db/connection');

const PUBLIC_COLUMNS = ['id', 'name', 'email', 'created_at', 'updated_at'];

/** Returns the full row including password_hash: only the login flow may use this. */
const findByEmail = (email) => db('users').whereRaw('LOWER(email) = LOWER(?)', [email]).first();

/** Returns public columns only (no password_hash). */
const findById = (id) => db('users').select(PUBLIC_COLUMNS).where({ id }).first();

const create = async ({ name, email, passwordHash }) => {
  const [user] = await db('users')
    .insert({ name, email: email.toLowerCase(), password_hash: passwordHash })
    .returning(PUBLIC_COLUMNS);
  return user;
};

/** Changes the display name. Returns undefined when the user does not exist. */
const updateName = async (id, name) => {
  const [user] = await db('users').where({ id }).update({ name }).returning(PUBLIC_COLUMNS);
  return user;
};

module.exports = { findByEmail, findById, create, updateName };
