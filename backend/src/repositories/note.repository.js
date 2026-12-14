const db = require('../db/connection');

const COLUMNS = ['id', 'title', 'content', 'is_pinned', 'created_at', 'updated_at'];

// Whitelist: the sort key from the request is never put into SQL directly.
const SORT_COLUMNS = { updated_at: 'updated_at', created_at: 'created_at', title: 'title' };

// % and _ are wildcards in LIKE; escape them so a search for "50%" means exactly that.
const escapeLike = (value) => value.replace(/[\\%_]/g, '\\$&');

// Every query below filters by user_id. That is what keeps one user's notes private.
const forUser = (userId) => db('notes').where({ user_id: userId });

const findAllByUser = async (
  userId,
  { page = 1, limit = 10, search, sort = 'updated_at', order = 'desc', from, to } = {}
) => {
  const base = forUser(userId);

  if (search) {
    const pattern = `%${escapeLike(search)}%`;
    base.andWhere((qb) => qb.whereILike('title', pattern).orWhereILike('content', pattern));
  }

  // Date range on the last update.
  if (from) base.andWhere('updated_at', '>=', from);
  if (to) base.andWhere('updated_at', '<=', to);

  const [{ count }] = await base.clone().count({ count: '*' });

  const direction = order === 'asc' ? 'asc' : 'desc';
  const rows = await base
    .clone()
    .select(COLUMNS)
    .orderBy('is_pinned', 'desc') // pinned notes always come first
    .orderBy(SORT_COLUMNS[sort] || 'updated_at', direction)
    .orderBy('id', direction) // stable order when two notes share the same timestamp
    .limit(limit)
    .offset((page - 1) * limit);

  return { rows, total: Number(count) };
};

const findByIdAndUser = (id, userId) => forUser(userId).where({ id }).select(COLUMNS).first();

const create = async ({ userId, title, content }) => {
  const [note] = await db('notes').insert({ user_id: userId, title, content }).returning(COLUMNS);
  return note;
};

/** Updates only the fields present in `patch`. Returns the updated row, or undefined. */
const update = async (id, userId, patch) => {
  const [note] = await forUser(userId).where({ id }).update(patch).returning(COLUMNS);
  return note;
};

/** Returns the number of deleted rows (0 when the note does not exist or is not the user's). */
const remove = (id, userId) => forUser(userId).where({ id }).del();

const getStatsByUser = async (userId) => {
  const row = await forUser(userId)
    .count({ total: '*' })
    .max({ lastUpdated: 'updated_at' })
    .first();
  // PostgreSQL returns COUNT(*) as a string.
  return { totalNotes: Number(row.total), lastUpdated: row.lastUpdated };
};

const findAllForExport = (userId) => forUser(userId).select(COLUMNS).orderBy('id', 'asc');

/** All rows or none. */
const createMany = (rows) => db.transaction((trx) => trx.batchInsert('notes', rows, 100));

module.exports = {
  findAllByUser,
  findByIdAndUser,
  create,
  update,
  remove,
  getStatsByUser,
  findAllForExport,
  createMany,
};
