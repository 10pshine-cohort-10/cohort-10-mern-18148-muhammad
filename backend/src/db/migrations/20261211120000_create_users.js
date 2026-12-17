/**
 * users table, plus a reusable trigger function that keeps updated_at current.
 * (MySQL had ON UPDATE CURRENT_TIMESTAMP; PostgreSQL needs a trigger for that.)
 */
exports.up = async (knex) => {
  await knex.raw(`
    CREATE OR REPLACE FUNCTION set_updated_at() RETURNS trigger AS $$
    BEGIN
      NEW.updated_at = NOW();
      RETURN NEW;
    END;
    $$ LANGUAGE plpgsql;
  `);

  await knex.schema.createTable('users', (table) => {
    table.increments('id').primary();
    table.string('name', 50).notNullable();
    table.string('email', 255).notNullable();
    table.string('password_hash', 255).notNullable();
    table.timestamps(true, true); // created_at, updated_at (timestamptz, default now())
  });

  // Unique and case-insensitive: "A@x.com" and "a@x.com" are the same person.
  await knex.raw('CREATE UNIQUE INDEX users_email_lower_unique ON users (LOWER(email))');

  await knex.raw(`
    CREATE TRIGGER users_set_updated_at
    BEFORE UPDATE ON users
    FOR EACH ROW EXECUTE FUNCTION set_updated_at();
  `);
};

exports.down = async (knex) => {
  await knex.schema.dropTableIfExists('users');
  await knex.raw('DROP FUNCTION IF EXISTS set_updated_at()');
};
