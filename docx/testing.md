# Testing

Backend tests use **Mocha + Chai + Sinon + Supertest**, and **nyc** for coverage.

## What needs what

| Kind                | Where                                  | Needs PostgreSQL?                                     |
| ------------------- | -------------------------------------- | ----------------------------------------------------- |
| Unit (mocked)       | `test/unit/{services,controllers,...}` | No                                                    |
| Repository          | `test/unit/repositories`               | Yes, the **test** database                            |
| Integration / flows | `test/integration`                     | Yes for `*.flow` and `db.connection`; no for the rest |

## One-time setup

1. Start PostgreSQL and create the test database (see `docs/database.md`).
   With Docker the `notes_app_test` database is created for you.
2. Make sure `backend/.env` has the same `DB_USER`, `DB_PASSWORD` and `DB_NAME_TEST` as the database.

## Commands (run inside `backend/`)

```bash
npm test               # all tests
npm run test:coverage  # all tests + coverage report (coverage/lcov.info for SonarQube)
npm run lint
```

## How the database is handled

- Tests always run with `NODE_ENV=test`, on `DB_NAME_TEST`. They never touch your development data.
  A guard refuses to run database tests against any database whose name does not contain `test`.
- Each database test file runs the migrations, and every test starts with empty tables.
- After the whole run the migrations are rolled back, so the test database is left clean.
- If PostgreSQL is not running, only the database suites fail (with a clear message);
  all other tests still pass.
- `test/helpers/setupEnv.js` forces `NODE_ENV=test` and very high rate limits, whatever `.env` says.

## Coverage target

`.nycrc` fails the run when coverage drops below: lines 80%, statements 80%, functions 80%,
branches 70%. Currently about 98% of lines are covered (services and controllers: 98% / 100%).
`src/server.js`, migrations and seeds are excluded.

## Writing new tests

- New logic gets a unit test with its dependencies stubbed (Sinon). Stub the _module object_
  (`sinon.stub(noteRepository, 'create')`), not a destructured function.
- New endpoints get a flow test that goes through the real API and database.
- Use `signupUser()` from `test/helpers/factories.js` to get a logged-in user in one line.
- `chai` is pinned to v4 and `sinon-chai` to v3 on purpose: newer versions are ESM-only.
