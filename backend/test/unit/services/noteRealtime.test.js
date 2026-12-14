const { expect } = require('chai');
const sinon = require('sinon');
const noteRepository = require('../../../src/repositories/note.repository');
const realtime = require('../../../src/socket');
const noteService = require('../../../src/services/note.service');

const row = {
  id: 1,
  user_id: 7,
  title: 'Shopping',
  content: '<p>Milk</p>',
  is_pinned: false,
  created_at: new Date('2026-12-14T10:00:00Z'),
  updated_at: new Date('2026-12-14T10:00:00Z'),
};

describe('note.service live events', () => {
  let emit;

  beforeEach(() => {
    emit = sinon.stub(realtime, 'emitToUser');
  });

  afterEach(() => sinon.restore());

  it('create sends note:created to the owner', async () => {
    sinon.stub(noteRepository, 'create').resolves(row);

    await noteService.create(7, { title: 'Shopping', content: '<p>Milk</p>' });

    sinon.assert.calledOnceWithMatch(emit, 7, 'note:created', { id: 1 });
  });

  it('update sends note:updated to the owner', async () => {
    sinon.stub(noteRepository, 'update').resolves(row);

    await noteService.update(7, 1, { title: 'Shopping' });

    sinon.assert.calledOnceWithMatch(emit, 7, 'note:updated', { id: 1 });
  });

  it('pinning sends note:updated to the owner', async () => {
    sinon.stub(noteRepository, 'update').resolves({ ...row, is_pinned: true });

    await noteService.setPinned(7, 1, true);

    sinon.assert.calledOnceWithMatch(emit, 7, 'note:updated', { id: 1 });
  });

  it('remove sends note:deleted with the id', async () => {
    sinon.stub(noteRepository, 'remove').resolves(1);

    await noteService.remove(7, '1');

    sinon.assert.calledOnceWithExactly(emit, 7, 'note:deleted', { id: 1 });
  });

  it('sends nothing when the note does not exist or belongs to someone else', async () => {
    sinon.stub(noteRepository, 'update').resolves(undefined);
    sinon.stub(noteRepository, 'remove').resolves(0);

    const failures = await Promise.allSettled([
      noteService.update(7, 99, { title: 'x' }),
      noteService.setPinned(7, 99, true),
      noteService.remove(7, 99),
    ]);

    expect(failures.every((result) => result.status === 'rejected')).to.equal(true);
    sinon.assert.notCalled(emit);
  });

  it('sends nothing when the database write fails', async () => {
    sinon.stub(noteRepository, 'create').rejects(new Error('db down'));

    let error;
    try {
      await noteService.create(7, { title: 'x', content: '' });
    } catch (err) {
      error = err;
    }

    expect(error.message).to.equal('db down');
    sinon.assert.notCalled(emit);
  });
});
