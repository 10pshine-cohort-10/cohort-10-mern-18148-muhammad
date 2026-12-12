const sinon = require('sinon');
const { expect } = require('chai');
const validate = require('../../../src/middlewares/validate');
const {
  createNoteSchema,
  updateNoteSchema,
  noteIdParamSchema,
  listNotesQuerySchema,
} = require('../../../src/validators/note.validator');
const { ValidationError } = require('../../../src/utils/errors');

const run = (schema, source, value) => {
  const req = { [source]: value };
  const next = sinon.spy();
  validate(schema, source)(req, {}, next);
  return { req, error: next.firstCall.args[0] };
};

describe('note validators', () => {
  describe('createNoteSchema', () => {
    it('accepts a title and defaults content to an empty string', () => {
      const { req, error } = run(createNoteSchema, 'body', { title: '  Hello  ' });

      expect(error).to.equal(undefined);
      expect(req.body).to.deep.equal({ title: 'Hello', content: '' });
    });

    it('requires a title', () => {
      expect(run(createNoteSchema, 'body', { content: 'x' }).error).to.be.instanceOf(
        ValidationError
      );
      expect(run(createNoteSchema, 'body', { title: '   ' }).error).to.be.instanceOf(
        ValidationError
      );
    });

    it('rejects a title longer than 200 characters', () => {
      const { error } = run(createNoteSchema, 'body', { title: 'a'.repeat(201) });

      expect(error).to.be.instanceOf(ValidationError);
    });

    it('rejects content longer than 100,000 characters', () => {
      const { error } = run(createNoteSchema, 'body', { title: 'x', content: 'a'.repeat(100001) });

      expect(error).to.be.instanceOf(ValidationError);
    });

    it('ignores fields the client should not set (userId, isPinned)', () => {
      const { req } = run(createNoteSchema, 'body', { title: 'x', userId: 99, isPinned: true });

      expect(req.body).to.not.have.property('userId');
      expect(req.body).to.not.have.property('isPinned');
    });
  });

  describe('updateNoteSchema', () => {
    it('keeps content undefined when it is not sent', () => {
      const { req } = run(updateNoteSchema, 'body', { title: 'x' });

      expect(req.body).to.deep.equal({ title: 'x' });
    });
  });

  describe('noteIdParamSchema', () => {
    it('converts a numeric string to a number', () => {
      const { req } = run(noteIdParamSchema, 'params', { id: '12' });

      expect(req.params.id).to.equal(12);
    });

    it('rejects non-numeric, zero, negative and out-of-range ids', () => {
      ['abc', '0', '-5', '1.5', '99999999999'].forEach((id) => {
        expect(run(noteIdParamSchema, 'params', { id }).error).to.be.instanceOf(ValidationError);
      });
    });
  });

  describe('listNotesQuerySchema', () => {
    it('applies defaults', () => {
      const { req } = run(listNotesQuerySchema, 'query', {});

      expect(req.query).to.deep.equal({ page: 1, limit: 10, sort: 'updated_at', order: 'desc' });
    });

    it('converts numeric strings and accepts valid sort options', () => {
      const { req } = run(listNotesQuerySchema, 'query', {
        page: '2',
        limit: '5',
        search: ' milk ',
        sort: 'title',
        order: 'asc',
      });

      expect(req.query).to.deep.equal({
        page: 2,
        limit: 5,
        search: 'milk',
        sort: 'title',
        order: 'asc',
      });
    });

    it('rejects a limit above 50, a page below 1 and an unknown sort column', () => {
      expect(run(listNotesQuerySchema, 'query', { limit: '51' }).error).to.be.instanceOf(
        ValidationError
      );
      expect(run(listNotesQuerySchema, 'query', { page: '0' }).error).to.be.instanceOf(
        ValidationError
      );
      expect(
        run(listNotesQuerySchema, 'query', { sort: 'user_id; DROP TABLE notes' }).error
      ).to.be.instanceOf(ValidationError);
    });
  });
});
