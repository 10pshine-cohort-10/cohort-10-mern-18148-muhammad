const sinon = require('sinon');
const { expect } = require('chai');
const noteController = require('../../../src/controllers/note.controller');
const noteService = require('../../../src/services/note.service');
const asyncHandler = require('../../../src/utils/asyncHandler');
const { NotFoundError } = require('../../../src/utils/errors');
const { mockReq, mockRes } = require('../../helpers/mockHttp');

const note = { id: 5, title: 'Shopping', content: '<p>Milk</p>' };

describe('note.controller', () => {
  afterEach(() => sinon.restore());

  describe('list', () => {
    it('returns 200 with data and pagination meta, for req.user.id', async () => {
      const meta = { page: 1, limit: 10, total: 1, totalPages: 1 };
      sinon.stub(noteService, 'list').resolves({ notes: [note], meta });
      const req = mockReq({ query: { page: 1, limit: 10 } });
      const res = mockRes();

      await noteController.list(req, res);

      expect(noteService.list).to.have.been.calledOnceWith(7, req.query);
      expect(res.status).to.have.been.calledWith(200);
      expect(res.json).to.have.been.calledWith({ success: true, data: [note], meta });
    });
  });

  describe('getOne', () => {
    it('returns 200 with the note, using req.user.id and the route id', async () => {
      sinon.stub(noteService, 'getById').resolves(note);
      const res = mockRes();

      await noteController.getOne(mockReq({ params: { id: 5 } }), res);

      expect(noteService.getById).to.have.been.calledOnceWith(7, 5);
      expect(res.status).to.have.been.calledWith(200);
      expect(res.json).to.have.been.calledWith({ success: true, data: note });
    });

    it('passes NotFoundError to next()', async () => {
      const error = new NotFoundError('Note not found');
      sinon.stub(noteService, 'getById').rejects(error);
      const next = sinon.spy();

      await asyncHandler(noteController.getOne)(mockReq({ params: { id: 99 } }), mockRes(), next);

      expect(next).to.have.been.calledOnceWith(error);
    });
  });

  describe('create', () => {
    it('returns 201 and writes a NOTE_CREATED audit log with the note id', async () => {
      sinon.stub(noteService, 'create').resolves(note);
      const req = mockReq({ body: { title: 'Shopping', content: '<p>Milk</p>' } });
      const res = mockRes();

      await noteController.create(req, res);

      expect(noteService.create).to.have.been.calledOnceWith(7, req.body);
      expect(res.status).to.have.been.calledWith(201);
      expect(res.json).to.have.been.calledWith({ success: true, data: note });
      const logged = req.log.info.firstCall.args[0];
      expect(logged).to.include({ action: 'NOTE_CREATED', noteId: 5, userId: 7 });
    });

    it('ignores any user id sent in the body (ownership comes from the token)', async () => {
      sinon.stub(noteService, 'create').resolves(note);
      const req = mockReq({ body: { title: 'x', userId: 999 } });

      await noteController.create(req, mockRes());

      expect(noteService.create.firstCall.args[0]).to.equal(7);
    });
  });

  describe('update', () => {
    it('returns 200 and writes a NOTE_UPDATED audit log', async () => {
      sinon.stub(noteService, 'update').resolves(note);
      const req = mockReq({ params: { id: 5 }, body: { title: 'New' } });
      const res = mockRes();

      await noteController.update(req, res);

      expect(noteService.update).to.have.been.calledOnceWith(7, 5, { title: 'New' });
      expect(res.status).to.have.been.calledWith(200);
      expect(req.log.info.firstCall.args[0]).to.include({ action: 'NOTE_UPDATED', noteId: 5 });
    });
  });

  describe('remove', () => {
    it('returns 204 with no body and writes a NOTE_DELETED audit log', async () => {
      sinon.stub(noteService, 'remove').resolves();
      const req = mockReq({ params: { id: 5 } });
      const res = mockRes();

      await noteController.remove(req, res);

      expect(noteService.remove).to.have.been.calledOnceWith(7, 5);
      expect(res.status).to.have.been.calledWith(204);
      expect(res.send).to.have.been.calledOnce;
      expect(res.json).to.not.have.been.called;
      expect(req.log.info.firstCall.args[0]).to.include({ action: 'NOTE_DELETED', noteId: 5 });
    });

    it('does not write an audit log when the delete fails', async () => {
      sinon.stub(noteService, 'remove').rejects(new NotFoundError());
      const req = mockReq({ params: { id: 5 } });
      const next = sinon.spy();

      await asyncHandler(noteController.remove)(req, mockRes(), next);

      expect(next).to.have.been.calledOnce;
      expect(req.log.info).to.not.have.been.called;
    });
  });
});
