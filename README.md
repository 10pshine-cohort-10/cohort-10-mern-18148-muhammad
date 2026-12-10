# Notes App

A full-stack web application where each user signs up, logs in and manages private notes
(create, edit, delete) with a rich text editor.

**Stack:** Node.js · Express · React · PostgreSQL · Pino · Mocha/Chai · Jest · SonarQube · Git

> This README is a skeleton. It is completed in PR-22 (final docs & release v1.0.0).

## Folder layout

```
notes-app/
├── backend/    # Express API (layered: routes → controllers → services → repositories)
├── frontend/   # React app (Vite)
├── docs/       # Database, SonarQube and API documentation
└── .github/    # PR template (CI workflows are added in PR-18)
```

## Branching model (simplified Git Flow)

| Branch           | Purpose                                           | Merges into                |
| ---------------- | ------------------------------------------------- | -------------------------- |
| `main`           | Production-ready code only. Tagged releases.      | —                          |
| `develop`        | Integration branch; all features land here first. | `main` (via release)       |
| `feature/<name>` | New functionality (e.g. `feature/notes-api`)      | `develop`                  |
| `test/<name>`    | Test-only work                                    | `develop`                  |
| `chore/<name>`   | Tooling, config, CI                               | `develop`                  |
| `fix/<name>`     | Bug fixes                                         | `develop`                  |
| `hotfix/<name>`  | Urgent production fix                             | `main` and `develop`       |
| `release/vX.Y.Z` | Prepare a release                                 | `main` (tag) and `develop` |

See [CONTRIBUTING.md](CONTRIBUTING.md) for the full workflow.

## Getting started

```bash
git clone https://github.com/muhammadachar435/cohort-10-mern-18148-muhammad.git
cd cohort-10-mern-18148-muhammad
npm install        # installs Husky git hooks, commitlint, lint-staged, Prettier
```

Backend and frontend setup instructions are added in PR-02 and PR-10.

## Commit convention

Commits follow [Conventional Commits](https://www.conventionalcommits.org/):
`type(scope): short description` where type is one of
`feat, fix, chore, test, docs, refactor, style, ci, perf`.

Example: `feat(notes): add notes crud api with ownership checks`
