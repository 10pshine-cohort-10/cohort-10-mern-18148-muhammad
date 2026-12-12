exports.up = async (knex) => {
  await knex.schema.createTable('notes', (table) => {
    table.increments('id').primary();
    table.integer('user_id').notNullable().references('id').inTable('users').onDelete('CASCADE');
    table.string('title', 200).notNullable();
    table.text('content'); // sanitized HTML from the rich text editor
    table.boolean('is_pinned').notNullable().defaultTo(false);
    table.timestamps(true, true);

    // Powers "my notes, newest first" without scanning the whole table.
    table.index(['user_id', 'updated_at'], 'idx_notes_user_updated');
  });

  await knex.raw(`
    CREATE TRIGGER notes_set_updated_at
    BEFORE UPDATE ON notes
    FOR EACH ROW EXECUTE FUNCTION set_updated_at();
  `);
};

exports.down = async (knex) => {
  await knex.schema.dropTableIfExists('notes');
};
