
const bcrypt = require('bcrypt');
const logger = require('../../utils/logger');

const DEMO_EMAIL = 'demo@example.com';
const DEMO_PASSWORD = 'Demo@1234'; // development only, documented in docs/database.md
const BCRYPT_COST = 10;

/**
 * Inserts one demo user and three sample notes. Safe to run repeatedly:
 * it replaces the demo user (their notes are removed by ON DELETE CASCADE)
 * and never touches other users.
 */
exports.seed = async (knex) => {
  // Checks the selected knex config, so `--env production` is blocked too.
  if (process.env.NODE_ENV === 'production' || !knex.client.config.allowDemoSeed) {
    throw new Error('Demo seed is allowed only in development');
  }

  try {
    await knex('users').whereRaw('LOWER(email)=?', [DEMO_EMAIL]).del();

    const passwordHash = await bcrypt.hash(DEMO_PASSWORD, BCRYPT_COST);

    const [user] = await knex('users')
      .insert({
        name: 'DEMO_USER',
        email: DEMO_EMAIL,
        password_hash: passwordHash,
      })
      .returning('id');

    await knex('notes').insert([
      {
        user_id: user.id,
        title: 'Welcome to Notes App',
        content: '<p>This is your <strong>first note</strong>. Edit or delete it any time.</p>',
        is_pinned: true,
      },
      {
        user_id: user.id,
        title: 'Meeting checklist',
        content: '<ul><li>Agenda</li><li>Action items</li><li>Follow-up date</li></ul>',
      },
      {
        user_id: user.id,
        title: 'Ideas',
        content: '<p>Dark mode, tags and a share link would be nice to have.</p>',
      },
    ]);
  } catch (err) {
    // Log the error with context and rethrow it for the Knex CLI.
    const error = new Error(`Demo seed failed: ${err.message}`, { cause: err });
    logger.error({ err: error }, 'Demo seed failed');
    throw error;
  }
};
