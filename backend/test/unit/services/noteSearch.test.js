const sinon = require('sinon');
const { expect } = require('chai');
const noteRepository = require('../../../src/repositories/note.repository');
const noteService = require('../../../src/services/note.service');
const { listNotesQuerySchema } = require('../../../src/validators/note.validator');

describe('search, filter and pin', () => {
  afterEach(() => sinon.restore());

  it('accepts a date range and rejects a reversed one', () => {
    const range = { from: '2026-12-01T00:00:00Z', to: '2026-12-02T00:00:00Z' };
    expect(listNotesQuerySchema.validate(range).error).to.equal(undefined);
    expect(listNotesQuerySchema.validate({ from: range.to, to: range.from }).error).to.not.equal(
      undefined
    );
  });

  it('passes the search to the repository for the current user only', async () => {
    const find = sinon.stub(noteRepository, 'findAllByUser').resolves({ rows: [], total: 0 });

    await noteService.list(7, { page: 1, limit: 9, search: 'meeting' });

    expect(find.firstCall.args[0]).to.equal(7);
    expect(find.firstCall.args[1]).to.include({ search: 'meeting' });
  });

  it('setPinned fails for a note that is not yours', async () => {
    sinon.stub(noteRepository, 'update').resolves(undefined);

    const error = await noteService.setPinned(7, 1, true).catch((err) => err);

    expect(error.message).to.equal('Note not found');
  });
});
