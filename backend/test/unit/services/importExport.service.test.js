const sinon = require('sinon');
const { expect } = require('chai');
const noteRepository = require('../../../src/repositories/note.repository');
const { exportNotes, importNotes } = require('../../../src/services/importExport.service');

const file = (data) => Buffer.from(JSON.stringify(data));
const messageOf = (promise) =>
  promise.then(
    () => '',
    (error) => error.message
  );

describe('importExport.service', () => {
  let createMany;

  beforeEach(() => {
    createMany = sinon.stub(noteRepository, 'createMany').resolves();
  });
  afterEach(() => sinon.restore());

  it('imports valid notes for the current user and cleans their HTML', async () => {
    const result = await importNotes(
      7,
      file({ notes: [{ title: 'A', content: '<p>x</p><script>y()</script>', user_id: 99 }] })
    );

    expect(result).to.include({ imported: 1, skipped: 0 });
    expect(createMany.firstCall.args[0][0]).to.include({ user_id: 7, content: '<p>x</p>' });
  });

  it('skips invalid items and reports them', async () => {
    const result = await importNotes(7, file([{ title: 'A' }, { title: '' }]));

    expect(result).to.include({ imported: 1, skipped: 1 });
    expect(result.errors[0].index).to.equal(1);
  });

  it('rejects broken JSON and saves nothing', async () => {
    expect(await messageOf(importNotes(7, Buffer.from('{oops')))).to.equal(
      'The file is not valid JSON'
    );
    expect(createMany.called).to.equal(false);
  });

  it('rejects too many notes', async () => {
    const notes = Array.from({ length: 1001 }, () => ({ title: 'A' }));

    expect(await messageOf(importNotes(7, file(notes)))).to.match(/at most 1000/);
  });

  it('an export can be imported again', async () => {
    sinon.stub(noteRepository, 'findAllForExport').resolves([
      {
        title: 'Plan',
        content: '<h1>Goal</h1><p><strong>go</strong></p>',
        is_pinned: true,
        created_at: new Date('2026-12-01T00:00:00Z'),
        updated_at: new Date('2026-12-02T00:00:00Z'),
      },
    ]);

    const json = await exportNotes(7, 'json');
    await importNotes(7, Buffer.from(json.body));
    expect(createMany.firstCall.args[0][0]).to.include({ title: 'Plan', is_pinned: true });

    const markdown = await exportNotes(7, 'md');
    expect(markdown.body).to.equal('# Plan\n\n# Goal\n\n**go**');
  });

  describe('docx and pdf export', () => {
    const rows = [
      {
        title: 'Plan',
        content: '<h1>Goal</h1><p>Ship it</p><ul><li>one</li><li>two</li></ul>',
        is_pinned: true,
        created_at: new Date('2026-12-01T00:00:00Z'),
        updated_at: new Date('2026-12-02T00:00:00Z'),
      },
    ];

    beforeEach(() => {
      sinon.stub(noteRepository, 'findAllForExport').resolves(rows);
    });

    it('makes a Word file', async () => {
      const file = await exportNotes(7, 'docx');

      expect(file.filename).to.match(/^notes-\d{4}-\d{2}-\d{2}\.docx$/);
      expect(file.contentType).to.equal(
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
      );
      expect(Buffer.isBuffer(file.body)).to.equal(true);
      expect(file.body.subarray(0, 2).toString()).to.equal('PK'); // a .docx is a zip file
    });

    it('makes a PDF file', async () => {
      const file = await exportNotes(7, 'pdf');

      expect(file.filename).to.match(/\.pdf$/);
      expect(file.contentType).to.equal('application/pdf');
      expect(file.body.subarray(0, 5).toString()).to.equal('%PDF-');
    });

    it('works when there are no notes', async () => {
      noteRepository.findAllForExport.resolves([]);

      expect((await exportNotes(7, 'docx')).body.length).to.be.greaterThan(0);
      expect((await exportNotes(7, 'pdf')).body.length).to.be.greaterThan(0);
    });
  });
});
