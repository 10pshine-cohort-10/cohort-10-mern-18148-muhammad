const request = require('supertest');
const { expect } = require('chai');
const app = require('../../src/app');
const { db, migrateLatest, truncateAll } = require('../helpers/db');
const { signupUser, bearer } = require('../helpers/factories');

const createNote = (token, body) => request(app).post('/api/notes').set(bearer(token)).send(body);

describe('notes flow (test database)', () => {
  let alice;
  let bob;

  before(migrateLatest);

  beforeEach(async () => {
    await truncateAll();
    alice = await signupUser({ name: 'Alice' });
    bob = await signupUser({ name: 'Bob' });
  });

  it('full journey: signup → login → create → list → update → delete → logout', async () => {
    const { credentials } = alice;

    const login = await request(app)
      .post('/api/auth/login')
      .send({ email: credentials.email, password: credentials.password });
    const token = login.body.data.accessToken;

    const created = await createNote(token, { title: 'Plan', content: '<p>Step 1</p>' });
    expect(created.status).to.equal(201);
    const { id } = created.body.data;

    const list = await request(app).get('/api/notes').set(bearer(token));
    expect(list.status).to.equal(200);
    expect(list.body.data.map((n) => n.id)).to.deep.equal([id]);
    expect(list.body.meta).to.deep.equal({ page: 1, limit: 10, total: 1, totalPages: 1 });

    const updated = await request(app)
      .put(`/api/notes/${id}`)
      .set(bearer(token))
      .send({ title: 'Plan v2', content: '<p>Step 1</p><p>Step 2</p>' });
    expect(updated.status).to.equal(200);
    expect(updated.body.data.title).to.equal('Plan v2');

    const fetched = await request(app).get(`/api/notes/${id}`).set(bearer(token));
    expect(fetched.body.data.content).to.equal('<p>Step 1</p><p>Step 2</p>');

    const deleted = await request(app).delete(`/api/notes/${id}`).set(bearer(token));
    expect(deleted.status).to.equal(204);
    expect(deleted.text).to.equal('');

    const gone = await request(app).get(`/api/notes/${id}`).set(bearer(token));
    expect(gone.status).to.equal(404);

    const logout = await request(app).post('/api/auth/logout').set(bearer(token));
    expect(logout.status).to.equal(200);
  });

  describe('user isolation: A cannot touch B’s notes', () => {
    let aliceNoteId;

    beforeEach(async () => {
      const res = await createNote(alice.accessToken, {
        title: 'Alice private',
        content: '<p>x</p>',
      });
      aliceNoteId = res.body.data.id;
    });

    it('Bob gets 404 (not 403) when reading Alice’s note', async () => {
      const res = await request(app).get(`/api/notes/${aliceNoteId}`).set(bearer(bob.accessToken));

      expect(res.status).to.equal(404);
      expect(res.body.error.code).to.equal('NOT_FOUND');
    });

    it('Bob cannot edit Alice’s note, and it stays unchanged', async () => {
      const res = await request(app)
        .put(`/api/notes/${aliceNoteId}`)
        .set(bearer(bob.accessToken))
        .send({ title: 'Hacked' });

      expect(res.status).to.equal(404);
      const [row] = await db('notes').where({ id: aliceNoteId });
      expect(row.title).to.equal('Alice private');
    });

    it('Bob cannot delete Alice’s note, and it still exists', async () => {
      const res = await request(app)
        .delete(`/api/notes/${aliceNoteId}`)
        .set(bearer(bob.accessToken));

      expect(res.status).to.equal(404);
      expect(await db('notes').where({ id: aliceNoteId })).to.have.length(1);
    });

    it('Bob’s list and search never include Alice’s notes', async () => {
      await createNote(bob.accessToken, { title: 'Bob note' });

      const list = await request(app).get('/api/notes').set(bearer(bob.accessToken));
      const search = await request(app).get('/api/notes?search=Alice').set(bearer(bob.accessToken));

      expect(list.body.data.map((n) => n.title)).to.deep.equal(['Bob note']);
      expect(search.body.meta.total).to.equal(0);
    });

    it('a user id sent in the body cannot create a note for someone else', async () => {
      const res = await createNote(bob.accessToken, { title: 'Sneaky', userId: alice.user.id });

      expect(res.status).to.equal(201);
      const [row] = await db('notes').where({ id: res.body.data.id });
      expect(row.user_id).to.equal(bob.user.id);
    });
  });

  describe('security of stored content', () => {
    it('strips scripts and event handlers before saving, and returns the clean version', async () => {
      const res = await createNote(alice.accessToken, {
        title: 'XSS try',
        content:
          '<p>Hi</p><script>alert(1)</script><img src=x onerror=alert(2)><a href="javascript:alert(3)">x</a>',
      });

      expect(res.body.data.content).to.not.match(/script|onerror|javascript:/i);
      const [row] = await db('notes').where({ id: res.body.data.id });
      expect(row.content).to.not.match(/script|onerror|javascript:/i);
      expect(row.content).to.include('<p>Hi</p>');
    });
  });

  describe('validation', () => {
    it('rejects a missing title with field details', async () => {
      const res = await createNote(alice.accessToken, { content: '<p>no title</p>' });

      expect(res.status).to.equal(400);
      expect(res.body.error.details[0].field).to.equal('title');
    });

    it('rejects an over-long title', async () => {
      const res = await createNote(alice.accessToken, { title: 'a'.repeat(201) });

      expect(res.status).to.equal(400);
    });

    it('rejects ids that are not positive integers, including huge ones', async () => {
      for (const id of ['abc', '0', '-1', '99999999999']) {
        const res = await request(app).get(`/api/notes/${id}`).set(bearer(alice.accessToken));
        expect(res.status, id).to.equal(400);
      }
    });

    it('returns 404 for a well-formed id that does not exist', async () => {
      const res = await request(app).get('/api/notes/999999').set(bearer(alice.accessToken));

      expect(res.status).to.equal(404);
    });

    it('requires authentication on every notes endpoint', async () => {
      const calls = [
        request(app).get('/api/notes'),
        request(app).post('/api/notes').send({ title: 'x' }),
        request(app).get('/api/notes/1'),
        request(app).put('/api/notes/1').send({ title: 'x' }),
        request(app).delete('/api/notes/1'),
      ];

      const results = await Promise.all(calls);

      results.forEach((res) => expect(res.status).to.equal(401));
    });
  });

  describe('listing', () => {
    beforeEach(async () => {
      for (let i = 1; i <= 12; i += 1) {
        await createNote(alice.accessToken, { title: `Note ${String(i).padStart(2, '0')}` });
      }
    });

    it('paginates with meta and returns the newest note first', async () => {
      const page1 = await request(app)
        .get('/api/notes?page=1&limit=5')
        .set(bearer(alice.accessToken));
      const page3 = await request(app)
        .get('/api/notes?page=3&limit=5')
        .set(bearer(alice.accessToken));

      expect(page1.body.meta).to.deep.equal({ page: 1, limit: 5, total: 12, totalPages: 3 });
      expect(page1.body.data[0].title).to.equal('Note 12');
      expect(page3.body.data).to.have.length(2);
    });

    it('sorts by title ascending when asked', async () => {
      const res = await request(app)
        .get('/api/notes?sort=title&order=asc&limit=3')
        .set(bearer(alice.accessToken));

      expect(res.body.data.map((n) => n.title)).to.deep.equal(['Note 01', 'Note 02', 'Note 03']);
    });

    it('rejects an invalid sort column instead of passing it to SQL', async () => {
      const res = await request(app)
        .get('/api/notes?sort=password_hash')
        .set(bearer(alice.accessToken));

      expect(res.status).to.equal(400);
    });

    it('rejects a limit above 50', async () => {
      const res = await request(app).get('/api/notes?limit=500').set(bearer(alice.accessToken));

      expect(res.status).to.equal(400);
    });
  });
});
