# Database

The app uses **PostgreSQL 16** through **knex** (query builder + migrations) and the `pg` driver.
The schema is created only by versioned migrations in `backend/src/db/migrations/`; never edit the
database by hand.

## ER diagram

```mermaid
erDiagram
    users ||--o{ notes : "has"
    users ||--o{ refresh_tokens : "has"

    users {
        int id PK
        varchar name "max 50"
        varchar email "unique, case-insensitive"
        varchar password_hash "bcrypt"
        timestamptz created_at
        timestamptz updated_at
    }
    notes {
        int id PK
        int user_id FK "ON DELETE CASCADE"
        varchar title "max 200"
        text content "sanitized HTML"
        boolean is_pinned "default false"
        timestamptz created_at
        timestamptz updated_at
    }
    refresh_tokens {
        int id PK
        int user_id FK "ON DELETE CASCADE"
        varchar token_hash "unique, SHA-256 of the token"
        timestamptz expires_at
        timestamptz revoked_at "null until revoked"
        timestamptz created_at
    }
```

## Tables

| Table            | Purpose                                    | Important constraints                                                                       |
| ---------------- | ------------------------------------------ | ------------------------------------------------------------------------------------------- |
| `users`          | Registered accounts                        | Unique index on `LOWER(email)` so `A@x.com` and `a@x.com` cannot both exist                 |
| `notes`          | Private notes, each owned by one user      | `user_id` FK with `ON DELETE CASCADE`; index `idx_notes_user_updated (user_id, updated_at)` |
| `refresh_tokens` | Hashed refresh tokens (revocable sessions) | `token_hash` unique; `user_id` FK with `ON DELETE CASCADE` and its own index                |

Design notes:

- **Deleting a user deletes their notes and refresh tokens** (cascade), so no orphan rows remain.
- **`updated_at` is maintained by a database trigger** (`set_updated_at()`), so it is correct even
  if a row is changed outside the API. MySQL's `ON UPDATE CURRENT_TIMESTAMP` does not exist in
  PostgreSQL.
- **Timestamps are `timestamptz`**, stored in UTC and converted by the client, which avoids
  time zone bugs.
- Only a **hash** of the refresh token is stored. A leaked database does not leak usable tokens.

## Setup

### 1. Start PostgreSQL

**Option A: Docker (recommended)**

```bash
# from the repository root, after creating backend/.env from backend/.env.example
docker compose --env-file backend/.env up -d postgres
```

This creates the `notes_app` database and, on first start only, `notes_app_test`.
Stop it with `docker compose --env-file backend/.env down` (add `-v` to also delete the data).

**Option B: PostgreSQL installed locally**

```sql
CREATE USER notes_user WITH PASSWORD 'your_password' CREATEDB;
CREATE DATABASE notes_app OWNER notes_user;
CREATE DATABASE notes_app_test OWNER notes_user;
```

Use the same values for `DB_USER`, `DB_PASSWORD`, `DB_NAME` and `DB_NAME_TEST` in `backend/.env`.

### 2. Run migrations and seed

```bash
cd backend
npm run migrate            # create / update tables (development database)
npm run seed               # demo user + 3 sample notes
npm run migrate:test       # same migrations on the test database
```

## Commands

| Command                    | What it does                                            |
| -------------------------- | ------------------------------------------------------- |
| `npm run migrate`          | Apply all pending migrations                            |
| `npm run migrate:rollback` | Undo the most recent batch of migrations                |
| `npm run migrate:status`   | List applied and pending migrations                     |
| `npm run migrate:test`     | Apply migrations to `DB_NAME_TEST` (`NODE_ENV=test`)    |
| `npm run seed`             | Insert the demo user and notes (safe to run repeatedly) |

Create a new migration with `npx knex migrate:make add_something`. Never edit a migration that
has already been merged; add a new one instead.

## Demo account (development only)

| Field    | Value              |
| -------- | ------------------ |
| Email    | `demo@example.com` |
| Password | `Demo@1234`        |

The seed refuses to run when `NODE_ENV=production`.

## Troubleshooting

| Problem                                    | Fix                                                                                          |
| ------------------------------------------ | -------------------------------------------------------------------------------------------- |
| `password authentication failed for user`  | `DB_USER` / `DB_PASSWORD` in `backend/.env` do not match the database user                   |
| `ECONNREFUSED 127.0.0.1:5432`              | PostgreSQL is not running (start the container / service) or `DB_PORT` is wrong              |
| `database "notes_app_test" does not exist` | The Docker volume was created earlier. Create it manually: `CREATE DATABASE notes_app_test;` |
| Port 5432 already in use                   | Another PostgreSQL is running. Stop it or change `DB_PORT` in `backend/.env`                 |
