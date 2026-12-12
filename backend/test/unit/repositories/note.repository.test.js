const { expect } = require('chai');
const userRepository = require('../../../src/repositories/user.repository');
const noteRepository = require('../../../src/repositories/note.repository');
const { db, migrateLatest, truncateAll } = require('../../helpers/db');

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const makeUser = (email) =>
  userRepository.create({ name: 'User', email, passwordHash: '$2b$04$x'.padEnd(60, 'x') });

describe('note.repository (test database)', () => {
  let alice;
  let bob;

  before(migrateLatest);

  beforeEach(async () => {
    await truncateAll();
    alice = await makeUser('alice@example.com');
    bob = await makeUser('bob@example.com');
  });

  describe('create / findByIdAndUser', () => {
    it('creates a note and finds it for its owner', async () => {
      const created = await noteRepository.create({
        userId: alice.id,
        title: 'Hello',
        content: '<p>World</p>',
      });

      const found = await noteRepository.findByIdAndUser(created.id, alice.id);

      expect(found).to.include({ title: 'Hello', content: '<p>World</p>', is_pinned: false });
      expect(found).to.not.have.property('user_id');
    });

    it('does not find a note through a different user', async () => {
      const created = await noteRepository.create({
        userId: alice.id,
        title: 'Private',
        content: '',
      });

      expect(await noteRepository.findByIdAndUser(created.id, bob.id)).to.equal(undefined);
    });
  });

  describe('findAllByUser', () => {
    it('returns only the rows of that user', async () => {
      await noteRepository.create({ userId: alice.id, title: 'A1', content: '' });
      await noteRepository.create({ userId: alice.id, title: 'A2', content: '' });
      await noteRepository.create({ userId: bob.id, title: 'B1', content: '' });

      const { rows, total } = await noteRepository.findAllByUser(alice.id);

      expect(total).to.equal(2);
      expect(rows.map((n) => n.title)).to.have.members(['A1', 'A2']);
    });

    it('sorts by updated_at descending by default (newest first)', async () => {
      const first = await noteRepository.create({ userId: alice.id, title: 'first', content: '' });
      await sleep(15);
      await noteRepository.create({ userId: alice.id, title: 'second', content: '' });
      await sleep(15);
      await noteRepository.update(first.id, alice.id, { title: 'first (edited)' });

      const { rows } = await noteRepository.findAllByUser(alice.id);

      expect(rows.map((n) => n.title)).to.deep.equal(['first (edited)', 'second']);
    });

    it('supports sorting by title in both directions', async () => {
      await noteRepository.create({ userId: alice.id, title: 'banana', content: '' });
      await noteRepository.create({ userId: alice.id, title: 'apple', content: '' });

      const asc = await noteRepository.findAllByUser(alice.id, { sort: 'title', order: 'asc' });
      const desc = await noteRepository.findAllByUser(alice.id, { sort: 'title', order: 'desc' });

      expect(asc.rows.map((n) => n.title)).to.deep.equal(['apple', 'banana']);
      expect(desc.rows.map((n) => n.title)).to.deep.equal(['banana', 'apple']);
    });

    it('paginates and reports the total', async () => {
      for (let i = 1; i <= 5; i += 1) {
        await noteRepository.create({ userId: alice.id, title: `note ${i}`, content: '' });
      }

      const page1 = await noteRepository.findAllByUser(alice.id, { page: 1, limit: 2 });
      const page3 = await noteRepository.findAllByUser(alice.id, { page: 3, limit: 2 });

      expect(page1.total).to.equal(5);
      expect(page1.rows).to.have.length(2);
      expect(page3.rows).to.have.length(1);
    });

    it('searches title and content, ignoring letter case', async () => {
      await noteRepository.create({ userId: alice.id, title: 'Groceries', content: '<p>Milk</p>' });
      await noteRepository.create({
        userId: alice.id,
        title: 'Work',
        content: '<p>MILKY report</p>',
      });
      await noteRepository.create({ userId: alice.id, title: 'Other', content: '<p>nothing</p>' });

      const { rows } = await noteRepository.findAllByUser(alice.id, { search: 'milk' });

      expect(rows.map((n) => n.title)).to.have.members(['Groceries', 'Work']);
    });

    it('treats % and _ in the search text literally, not as wildcards', async () => {
      await noteRepository.create({ userId: alice.id, title: '50% off', content: '' });
      await noteRepository.create({ userId: alice.id, title: 'plain note', content: '' });
      await noteRepository.create({ userId: alice.id, title: 'a_b', content: '' });
      await noteRepository.create({ userId: alice.id, title: 'axb', content: '' });

      const percent = await noteRepository.findAllByUser(alice.id, { search: '%' });
      const underscore = await noteRepository.findAllByUser(alice.id, { search: 'a_b' });

      expect(percent.rows.map((n) => n.title)).to.deep.equal(['50% off']);
      expect(underscore.rows.map((n) => n.title)).to.deep.equal(['a_b']);
    });

    it('never searches another user’s notes', async () => {
      await noteRepository.create({ userId: bob.id, title: 'secret plan', content: '' });

      const { rows, total } = await noteRepository.findAllByUser(alice.id, { search: 'secret' });

      expect(rows).to.deep.equal([]);
      expect(total).to.equal(0);
    });
  });

  describe('update', () => {
    it('changes the fields and refreshes updated_at (database trigger)', async () => {
      const created = await noteRepository.create({ userId: alice.id, title: 'Old', content: 'x' });
      await sleep(20);

      const updated = await noteRepository.update(created.id, alice.id, { title: 'New' });

      expect(updated.title).to.equal('New');
      expect(updated.content).to.equal('x');
      expect(updated.updated_at.getTime()).to.be.greaterThan(created.updated_at.getTime());
      expect(updated.created_at.getTime()).to.equal(created.created_at.getTime());
    });

    it('returns undefined and changes nothing when the note belongs to someone else', async () => {
      const created = await noteRepository.create({ userId: alice.id, title: 'Mine', content: '' });

      const result = await noteRepository.update(created.id, bob.id, { title: 'Hacked' });

      expect(result).to.equal(undefined);
      expect((await noteRepository.findByIdAndUser(created.id, alice.id)).title).to.equal('Mine');
    });
  });

  describe('remove', () => {
    it('deletes the row and returns 1', async () => {
      const created = await noteRepository.create({ userId: alice.id, title: 'Bye', content: '' });

      expect(await noteRepository.remove(created.id, alice.id)).to.equal(1);
      expect(await noteRepository.findByIdAndUser(created.id, alice.id)).to.equal(undefined);
    });

    it('returns 0 and keeps the note when another user tries to delete it', async () => {
      const created = await noteRepository.create({ userId: alice.id, title: 'Keep', content: '' });

      expect(await noteRepository.remove(created.id, bob.id)).to.equal(0);
      expect(await noteRepository.findByIdAndUser(created.id, alice.id)).to.be.an('object');
    });
  });

  it('deleting a user deletes their notes (ON DELETE CASCADE)', async () => {
    await noteRepository.create({ userId: alice.id, title: 'Gone soon', content: '' });

    await db('users').where({ id: alice.id }).del();

    const [{ count }] = await db('notes').count({ count: '*' });
    expect(Number(count)).to.equal(0);
  });
});
