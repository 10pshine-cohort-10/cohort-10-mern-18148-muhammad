
# Contributing

## Branch strategy

- `main` – production-ready, tagged releases only.
- `develop` – integration branch. Every PR targets `develop` (except releases/hotfixes).
- Work branches: `feature/*`, `test/*`, `chore/*`, `fix/*`, `hotfix/*`, `release/vX.Y.Z`.

Both `main` and `develop` are protected: PR required, 1 approval, status checks must pass.

## Steps for every PR

One-time setup:

```bash
npm install && npm --prefix backend install
```

```bash
git checkout develop
git pull origin develop
git checkout -b feature/notes-api

# ... write code + tests ...

npm run lint && npm test
# Runs format checks, backend ESLint, and backend tests.

git add .
git commit -m "feat(notes): add notes crud api with ownership checks"
git push -u origin feature/notes-api
# open PR on GitHub: feature/notes-api -> develop, fill the template
# after review + green CI: "Squash and merge", then delete the branch
```

## Commit messages

Format: `type(scope): short description`

Allowed types: `feat`, `fix`, `chore`, `test`, `docs`, `refactor`, `style`, `ci`, `perf`.

A message like `update stuff` is rejected by commitlint.

## Definition of Done

- Code follows the folder structure and naming conventions.
- ESLint and Prettier pass with zero errors.
- New logic has unit tests; all tests pass.
- Important actions and errors are logged with Pino; no `console.log`.
- Errors are thrown as `AppError` subclasses and handled by the global middleware.
- No secrets in code; new env variables are added to `.env.example`.
- PR description is complete; reviewed and approved; CI green.
