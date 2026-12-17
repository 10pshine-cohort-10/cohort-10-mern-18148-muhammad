# Notes App: frontend

React 19 + TypeScript + Vite + React Router + Tailwind CSS. Talks to the backend API in `../backend`.

## Run it

```bash
cd frontend
npm install
cp .env.example .env     # Windows: copy .env.example .env
npm run dev              # http://localhost:5173
```

Start the backend too (`cd backend && npm run dev`). Open the app at **http://localhost:5173**
(not `127.0.0.1`): the API only accepts that exact origin, and the login cookie only works
between `localhost` addresses.

| Command                 | What it does                                   |
| ----------------------- | ---------------------------------------------- |
| `npm run dev`           | Dev server with hot reload (port 5173, fixed)  |
| `npm run build`         | Type-check, then production build into `dist/` |
| `npm run preview`       | Serve the production build locally             |
| `npm run typecheck`     | TypeScript check only (no output)              |
| `npm run lint`          | ESLint (TypeScript + React + hooks)            |
| `npm test`              | Jest + React Testing Library                   |
| `npm run test:coverage` | Tests with coverage (`coverage/lcov.info`)     |

## Environment

| Variable       | Default                     | Meaning                               |
| -------------- | --------------------------- | ------------------------------------- |
| `VITE_API_URL` | `http://localhost:5000/api` | Backend base URL (must end in `/api`) |

Vite only exposes variables that start with `VITE_`, and everything in them is public.
Never put a secret in a `VITE_` variable.

## Structure

```
src/
├── api/          client.ts (axios + token refresh), tokenStore.ts
├── components/   common/ (ErrorBoundary, ...), layout/, notes/, editor/
├── context/      AuthContext
├── hooks/        useAuth, useNotes, useDebounce
├── layouts/      MainLayout
├── pages/        one file per route
├── routes/       AppRoutes, ProtectedRoute, PublicRoute
├── schemas/      form validation (zod)
├── types/        shared TypeScript types (User, Note, ...)
├── utils/        getErrorMessage, ...
└── __tests__/    tests (set up in PR-16)
```

## How login works

- On app load, `AuthContext` calls `/auth/refresh` then `/auth/me` to restore the session.

- After login the server returns an **access token** (15 minutes). It is kept **in memory only**
  (`api/tokenStore.ts`), never in `localStorage`.
- A second token, the **refresh token**, lives in an `httpOnly` cookie that JavaScript cannot read.
- When a request gets `401`, `api/client.ts` asks `/auth/refresh` for a new access token **once**,
  then retries the request. Several failing requests share that one refresh.
- If the refresh is refused, the session is over and the app is told through `onSessionExpired`.
