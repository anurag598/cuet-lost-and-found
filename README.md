# CUET Lost and Found

A centralized web platform for CUET students to report lost belongings, report found belongings,
search for possible matches, communicate with each other, and get their things back.

**Status: Phase 0 — project skeleton.** The frame is in place (config, database, error handling,
health endpoint, React shell). No product features are built yet. See
[docs/architecture.md](docs/architecture.md) for the full plan.

## Stack

| Layer    | Choice                                            |
| -------- | ------------------------------------------------- |
| Frontend | React 19, Vite, React Router, Tailwind CSS, axios |
| Backend  | Node 22, Express 5, ES modules                     |
| Database | MongoDB with Mongoose                             |
| Auth     | JWT access token + refresh cookie (Phase 1)        |
| Images   | Cloudinary (Phase 2)                              |
| AI       | OpenAI / Hugging Face behind a provider interface (Phase 8) |

## Getting started

Requirements: **Node 20.19+** (developed on 22.17) and a running **MongoDB** — either a local
`mongod` or a MongoDB Atlas connection string.

```bash
git clone https://github.com/anurag598/cuet-lost-and-found.git
cd cuet-lost-and-found

npm run setup                  # installs root, server, and client dependencies

cp server/.env.example server/.env
```

Open `server/.env` and set `MONGODB_URI`. Generate the two JWT secrets with:

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

Then start both packages together:

```bash
npm run dev
```

- Client — http://localhost:5173
- API — http://localhost:5000/api/v1
- Health check — http://localhost:5000/api/v1/health

The home page shows a system check panel. If it reports the API reachable and the database
connected, your setup is correct.

## Scripts

Run these from the project root:

| Command          | Does                                                |
| ---------------- | --------------------------------------------------- |
| `npm run dev`    | Starts the API and the client together              |
| `npm run setup`  | Installs dependencies in all three packages          |
| `npm test`       | Runs the server test suite (Jest + Supertest)       |
| `npm run lint`   | Lints both packages                                 |
| `npm run format` | Formats both packages with Prettier                 |
| `npm run build`  | Production build of the client                      |

To work on one side only, use `npm run dev:server` or `npm run dev:client`.

## Layout

```
cuet-lost-and-found/
├── client/      React app — features/, components/, api/, router/, hooks/
├── server/      Express API — modules/, middleware/, config/, events/, utils/
├── docs/        architecture, API reference, course deliverables
└── .github/     CI: lint and test on every push
```

The server is organised by **feature module**: everything about items lives in
`server/src/modules/items/`, and the client mirrors that under `client/src/features/`. Each build
phase adds one module per side.

Inside a module, a request always flows the same way, and the database is only ever touched from
a service:

```
route → validate (zod) → controller → service → model
```

## Environment variables

`server/.env` is validated by zod at boot — a missing or malformed value fails immediately with a
readable message rather than at the first request. See `server/.env.example` for the full list and
which phase each one belongs to.

Anything not needed yet is flag-guarded: `EMAIL_ENABLED=false` logs verification links to the
console instead of sending mail, and `AI_ENABLED=false` loads a no-op AI provider so the whole
application runs without any API keys.

## Contributing

- `main` stays deployable; `dev` is where phases integrate.
- Branch as `feature/<phase>-<name>`, e.g. `feature/01-authentication`.
- Conventional commit messages: `feat(items): add report lost form`.
- `npm run lint` and `npm test` must pass before a pull request.
