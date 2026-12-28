const sinon = require('sinon');
const { expect } = require('chai');
const noteRepository = require('../../../src/repositories/note.repository');
const noteService = require('../../../src/services/note.service');
const { NotFoundError } = require('../../../src/utils/errors');

const row = (overrides = {}) => ({
  id: 1,
  title: 'Shopping',
  content: '<p>Milk</p>',
  is_pinned: false,
  created_at: new Date('2026-12-01'),
  updated_at: new Date('2026-12-02'),
  ...overrides,
});

const rejectionOf = async (promise) => {
  try {
    await promise;
  } catch (err) {
    return err;
  }
  return undefined;
};

describe('note.service', () => {
  afterEach(() => sinon.restore());

  describe('create', () => {
    it('saves the note for the given user and returns the public shape', async () => {
      const create = sinon.stub(noteRepository, 'create').resolves(row());

      const note = await noteService.create(7, { title: 'Shopping', content: '<p>Milk</p>' });

      expect(create.firstCall.args[0]).to.include({ userId: 7, title: 'Shopping' });
      expect(note).to.deep.include({ id: 1, title: 'Shopping', isPinned: false });
      expect(note).to.not.have.property('user_id');
      expect(note).to.not.have.property('is_pinned');
    });

    it('sanitizes the HTML before saving (script tags removed)', async () => {
      const create = sinon.stub(noteRepository, 'create').resolves(row());

      await noteService.create(7, { title: 'x', content: '<p>Hi</p><script>alert(1)</script>' });

      expect(create.firstCall.args[0].content).to.equal('<p>Hi</p>');
    });

    it('saves empty content as an empty string', async () => {
      const create = sinon.stub(noteRepository, 'create').resolves(row({ content: '' }));

      await noteService.create(7, { title: 'x' });

      expect(create.firstCall.args[0].content).to.equal('');
    });
  });

  describe('list', () => {
    it('returns notes with pagination meta', async () => {
      sinon
        .stub(noteRepository, 'findAllByUser')
        .resolves({ rows: [row(), row({ id: 2 })], total: 25 });

      const result = await noteService.list(7, { page: 2, limit: 10 });

      expect(result.notes).to.have.length(2);
      expect(result.meta).to.deep.equal({ page: 2, limit: 10, total: 25, totalPages: 3 });
    });

    it('passes the user id and query through to the repository', async () => {
      const find = sinon.stub(noteRepository, 'findAllByUser').resolves({ rows: [], total: 0 });
      const query = { page: 1, limit: 5, search: 'milk', sort: 'title', order: 'asc' };

      await noteService.list(7, query);

      expect(find.calledOnceWithExactly(7, query)).to.equal(true);
    });

    it('has zero pages when the user has no notes', async () => {
      sinon.stub(noteRepository, 'findAllByUser').resolves({ rows: [], total: 0 });

      const result = await noteService.list(7, { page: 1, limit: 10 });

      expect(result.notes).to.deep.equal([]);
      expect(result.meta.totalPages).to.equal(0);
    });
  });

  describe('getById', () => {
    it('returns the note when it belongs to the user', async () => {
      const find = sinon.stub(noteRepository, 'findByIdAndUser').resolves(row());

      const note = await noteService.getById(7, 1);

      expect(find.calledOnceWithExactly(1, 7)).to.equal(true);
      expect(note.id).to.equal(1);
    });

    it('throws NotFoundError when the note does not exist or belongs to another user', async () => {
      sinon.stub(noteRepository, 'findByIdAndUser').resolves(undefined);

      const error = await rejectionOf(noteService.getById(7, 999));

      expect(error).to.be.instanceOf(NotFoundError);
      expect(error.message).to.equal('Note not found');
    });
  });

  describe('update', () => {
    it('updates title and sanitized content for the owner', async () => {
      const update = sinon.stub(noteRepository, 'update').resolves(row({ title: 'New' }));

      const note = await noteService.update(7, 1, {
        title: 'New',
        content: '<p>a</p><script>x</script>',
      });

      expect(update.calledOnceWithExactly(1, 7, { title: 'New', content: '<p>a</p>' })).to.equal(
        true
      );
      expect(note.title).to.equal('New');
    });

    it('leaves the content untouched when it is not sent', async () => {
      const update = sinon.stub(noteRepository, 'update').resolves(row());

      await noteService.update(7, 1, { title: 'Only title' });

      expect(update.firstCall.args[2]).to.deep.equal({ title: 'Only title' });
    });

    it('throws NotFoundError when updating another user’s (or a missing) note', async () => {
      sinon.stub(noteRepository, 'update').resolves(undefined);

      const error = await rejectionOf(noteService.update(7, 999, { title: 'x' }));

      expect(error).to.be.instanceOf(NotFoundError);
    });
  });

  describe('remove', () => {
    it('deletes the note for the owner', async () => {
      const remove = sinon.stub(noteRepository, 'remove').resolves(1);

      await noteService.remove(7, 1);

      expect(remove.calledOnceWithExactly(1, 7)).to.equal(true);
    });

    it('throws NotFoundError when nothing was deleted', async () => {
      sinon.stub(noteRepository, 'remove').resolves(0);

      const error = await rejectionOf(noteService.remove(7, 999));

      expect(error).to.be.instanceOf(NotFoundError);
    });
  });
});
