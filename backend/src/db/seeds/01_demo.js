const bcrypt = require('bcrypt');

const DEMO_EMAIL = 'demo@example.com';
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

  // The demo password comes from the environment so no password is stored in the code.
  const demoPassword = process.env.DEMO_PASSWORD;
  if (!demoPassword) {
    throw new Error('Set DEMO_PASSWORD in backend/.env before running the demo seed');
  }

  await knex('users').whereRaw('LOWER(email)=?', [DEMO_EMAIL]).del();

  const passwordHash = await bcrypt.hash(demoPassword, BCRYPT_COST);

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
};
