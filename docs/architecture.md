# Architecture

Approved reference for the CUET Lost and Found platform. Keep this file current — when a phase
changes a decision recorded here, update the decision rather than leaving it stale.

## 1. Shape

One repository, two independently runnable packages. The root `package.json` holds no application
dependencies; it exists so `npm run dev` can start both sides at once.

```
cuet-lost-and-found/
├── client/       React (Vite)      :5173
├── server/       Express API       :5000
├── docs/
├── .github/workflows/ci.yml
└── package.json  dev scripts only
```

The server is organised by **feature module**, not by file type. A module owns its whole vertical
slice — routes, controller, service, schema, model — so two people can build two features without
fighting over the same files. Cross-module reads go through the other module's *service*, never
directly into its model.

Request flow, with no layer skipped:

```
route → validate (zod) → controller → service → model
```

- **route** — declares the URL and attaches middleware. No logic.
- **validate** — a zod schema checks body, params and query. Rejects before any handler runs.
- **controller** — reads the request, calls one service, shapes the response. Thin.
- **service** — all business rules and ownership checks. The only layer that touches the database.
- **model** — Mongoose schema, indexes, query helpers.

Two cross-cutting pieces stop features tangling into each other:

- **Event bus** (`src/events/bus.js`) — a module publishes `item.created`; notifications and, later,
  the AI matcher subscribe. A throwing subscriber can never fail the request that published.
- **Error handler** (`src/middleware/errorHandler.js`) — the only place that formats an error, so
  the client has exactly one failure shape to handle.

## 2. Server layout

```
server/src/
├── app.js              builds the Express app — does not listen (this is what makes it testable)
├── server.js           connects the database, then listens
├── config/             env.js (zod-validated), db.js, constants.js, cloudinary.js
├── modules/
│   ├── health/         ✅ Phase 0
│   ├── auth/           Phase 1 — routes, controller, service, token.service, verification.service
│   ├── users/          Phase 1
│   ├── items/          Phase 2–3 — model, routes, controller, service, schema, query builder
│   ├── claims/         Phase 4
│   ├── conversations/  Phase 5 — messages live inside this module
│   ├── notifications/  Phase 5
│   ├── admin/          Phase 6 — moderation queue and audit log
│   └── ai/             Phase 8 — providers/, embedding, textMatch, imageMatch, chatbot
├── middleware/         authenticate, authorize, requireVerified, validate, upload, rateLimit,
│                       notFound, errorHandler
├── events/             bus.js and handlers/
├── utils/              ApiError, ApiResponse, logger, pagination
├── routes/index.js     mounts every module under /api/v1
└── seed/               first admin, demo data
```

Splitting `app.js` from `server.js` lets Supertest drive the API in-process with no port and no
database, and keeps middleware order defined in exactly one place.

## 3. Client layout

```
client/src/
├── router/       index.jsx, ProtectedRoute.jsx (Phase 1), RoleRoute.jsx (Phase 1)
├── api/          client.js (axios instance + interceptors), one file per backend module
├── context/      AuthContext (Phase 1), ToastContext
├── features/     auth/ items/ claims/ messages/ notifications/ admin/ chatbot/
│                 — each owns its pages, components and hooks
├── components/   ui/ (Button, Spinner, …) and layout/ (Navbar, Footer, Container)
├── hooks/        useAuth, useDebounce, usePagination
├── lib/          constants, formatters
├── pages/        Home, NotFound — cross-cutting only
└── styles/
```

Rule of thumb: if two features import a component, promote it to `components/`. Otherwise leave it
in the feature that uses it.

## 4. API

Everything under `/api/v1`. One router per module, mounted in `routes/index.js`.

```jsonc
// success
{ "success": true, "data": { }, "meta": { "page": 1, "total": 42 } }

// failure
{ "success": false, "message": "Item not found", "code": "ITEM_NOT_FOUND", "errors": [] }
```

| Base path        | Owns                                                              | Phase |
| ---------------- | ----------------------------------------------------------------- | ----- |
| `/health`        | health check, category and location lists                          | 0 ✅  |
| `/auth`          | register, login, refresh, logout, verify-email, me                 | 1     |
| `/users`         | profile read/update, public profile, avatar                        | 1     |
| `/items`         | create, list, search, detail, update, delete, images               | 2–3   |
| `/items/returned`| Recently Returned feed                                             | 3     |
| `/claims`        | file, list, approve, reject, complete                              | 4     |
| `/conversations` | threads and messages                                               | 5     |
| `/notifications` | list, unread count, mark read                                      | 5     |
| `/admin`         | moderation queue, ban user, audit log, stats                       | 6     |
| `/ai`            | suggest-matches, image-match, chat                                 | 8     |

Search and filtering are **not** separate endpoints — they are query parameters on `GET /items`:

```
/api/v1/items?type=lost&category=Electronics&q=calculator&place=Central%20Library
             &from=2026-08-01&sort=-occurredAt&page=2&limit=12
```

One endpoint, one index, one place to add a filter.

## 5. Data model

Seven collections. Every schema uses `timestamps: true`; every reference is a real `ObjectId` with
a `ref`.

**User** — name, email (unique), passwordHash, studentId (unique/sparse), department, batch, hall,
phone, `role: student | admin`, `verification: { status, method, verifiedAt, verifiedBy }`,
`emailVerification: { tokenHash, expiresAt }`, avatar, `tokenVersion`, isActive, isBanned.

**Item** — `type: lost | found`, title, description, category, tags[], images[{ url, publicId }],
`location: { place, details }`, occurredAt, reporter → User,
`status: open | claimed | returned | archived`,
`handover: { atSecurity, office, receiptCode, receivedBy, receivedAt }`,
`moderation: { state, reviewedBy, reviewedAt, reason }`,
`resolution: { matchedItem, claim, returnedAt }`, contactPreference,
`aiEmbeddings: { text[], image[], model, updatedAt }` (Phase 8).

**Claim** — item, claimant, message, proof[], `status: pending | approved | rejected | cancelled |
completed`, decidedBy, decidedAt, note.

**Conversation** — participants[], item, lastMessage, lastMessageAt. **Message** — conversation,
sender, body, readBy[]. **Notification** — recipient, type, title, body, link, isRead.
**AuditLog** — actor, action, targetType, targetId, before, after, reason.

Indexes:

| Collection      | Index                                   | Serves                    |
| --------------- | --------------------------------------- | ------------------------- |
| `items`         | `text(title, description, tags)`        | keyword search            |
| `items`         | `{ type, status, category, occurredAt }`| feed and filters          |
| `items`         | `{ "moderation.state", createdAt }`     | admin moderation queue    |
| `claims`        | `{ item, claimant }` unique             | blocks duplicate claims   |
| `notifications` | `{ recipient, isRead, createdAt }`      | unread badge              |
| `messages`      | `{ conversation, createdAt }`           | thread paging             |

## 6. Authentication

A **short-lived access token** (15 min) is returned in the JSON body and held in React memory only.
A **long-lived refresh token** (7 days) is set as an `httpOnly`, `sameSite`, `secure` cookie that
JavaScript cannot read. On a 401 the axios interceptor calls `POST /auth/refresh` once, then
replays the original request.

`tokenVersion` on the user document is the revocation switch: bumping it invalidates every token
already issued to that account.

**CUET student verification** lives in its own service so the rule can change without touching auth:

1. **Email domain** — registration only accepts `CUET_EMAIL_DOMAIN` from the environment.
2. **Email confirmation** — a hashed, expiring token; the account stays `pending` until it is used.
   With `EMAIL_ENABLED=false` the link is logged to the console so the flow is testable without SMTP.
3. **Admin override** — an admin can verify or reject manually. This is a real moderation feature,
   not just an escape hatch.

Until `verification.status === "verified"` an account can browse but cannot report, claim, or
message. That is one middleware, `requireVerified`, applied per route.

## 7. Authorization

Three checks, kept separate because they fail for different reasons:

| Check              | Where      | Question                                | Status |
| ------------------ | ---------- | --------------------------------------- | ------ |
| `authenticate`     | middleware | valid, non-revoked token?               | 401    |
| `authorize(role)`  | middleware | does this role reach this route at all?  | 403    |
| ownership          | service    | is this *their* item / claim / thread?   | 403    |

Ownership cannot live in middleware — you have to load the document before you know who owns it.
Services call a shared `assertCanEdit(user, doc)` helper that allows the owner or an admin.

On the client, `<RoleRoute allow={['admin']}>` hides admin screens. That is navigation convenience
only; every rule is enforced again on the server, because the client can be lied to.

## 8. AI service (Phase 8)

Three decisions that shape earlier phases, which is why they are settled now:

**Provider behind an interface.** No feature code imports an AI SDK. It calls
`aiProvider.embedText()`, `embedImage()`, `chat()`. Implementations: `openai.provider.js`,
`huggingface.provider.js`, and `null.provider.js` which returns nothing and never throws. With
`AI_ENABLED=false` the null provider loads and the entire application still works — every screen,
every test, every teammate without an API key.

**Embeddings computed off the request path.** Creating an item returns immediately and publishes
`item.created`. An AI handler computes the embedding, writes it to `item.aiEmbeddings`, and
publishes `item.embedded`, which the matcher and the notification module pick up. Nobody waits on a
model call while filling in a form.

**Matching is filter-then-rank.** Query the opposite `type`, same category, status `open`, within a
sensible date window — typically a few dozen documents — then rank *those* by cosine similarity on
the stored vectors and keep anything above a threshold. Suggestions stay suggestions: a human
confirms through the normal claim flow, because a wrong automatic match hands someone else's phone
to the wrong student.

If image matching later needs a real CLIP model, everything behind the provider interface moves to
a small Python service and only `providers/` changes. If the dataset outgrows in-memory ranking,
Atlas Vector Search replaces the ranking step alone.

## 9. Decisions on record

| Decision                                    | Why                                                                        |
| ------------------------------------------- | -------------------------------------------------------------------------- |
| One `items` collection with a `type` field  | Matching lost against found is one indexed query, and one text index covers search across both |
| Plain folders, not npm workspaces           | Each package owns its dependencies and deploys alone                        |
| Models inside their module                  | A module owns its vertical slice; fewer merge conflicts                     |
| Refresh token in an httpOnly cookie         | Nothing long-lived sits where an XSS could read it                          |
| Express 5                                   | Async errors propagate natively — no `asyncHandler` wrapper on every controller |
| Tailwind + Context, no state library        | The only global state is the current user and toasts                        |
| Categories and places as constants          | Promoting them to a collection later is a contained migration               |

Deliberately **not** installed: `socket.io` (Phase 5 messaging ships on polling; realtime is a swap
behind one hook), Redux/TanStack Query, BullMQ/Redis, `openai`, `@huggingface/inference`,
`nodemailer`. `express-mongo-sanitize` is incompatible with Express 5, and zod validation plus
strict Mongoose schemas already close the NoSQL injection path it guards.

## 10. Build phases

Each phase ends with something runnable, and maps to numbered requirements from the project brief.

| #   | Phase                | Delivers                                                              | Requirements |
| --- | -------------------- | --------------------------------------------------------------------- | ------------ |
| 0 ✅| Skeleton             | Both packages, config, DB, error handling, health endpoint, React shell, CI | — |
| 1   | Accounts             | Register, login, refresh, CUET verification, roles, profile           | 1, 2, 3      |
| 2   | Reporting items      | Report lost/found with images, description, category, date, location, status | 4–10  |
| 3   | Finding things       | Search, filters, sorting, pagination, Recently Returned feed          | 11, 16       |
| 4   | Claims and handover  | File/approve/reject claims, returned status, security drop-off        | 12, 14       |
| 5   | Talking              | In-app threads scoped to an item, notifications                       | 13, 15       |
| 6   | Admin moderation     | Moderation queue, ban user, audit log, dashboard                      | 17           |
| 7   | Polish               | Responsive pass, empty/loading states, accessibility, deployment      | 21           |
| 8   | Intelligence         | Description matching, image matching, chatbot assistant               | 18, 19, 20   |

Requirement 21 is listed at Phase 7 but is not deferred to it — Tailwind is mobile-first from Phase
0 and every screen is built responsive as it is written. Phase 7 catches what slipped through.

## 11. Git workflow

- `main` stays deployable. `dev` is where phases integrate.
- Feature branches: `feature/<phase>-<name>`, e.g. `feature/02-item-reporting`.
- Conventional commits: `feat(items): add report lost form`.
- A phase ends by merging `dev` into `main` and tagging `v0.<phase>`.
