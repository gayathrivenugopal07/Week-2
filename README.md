# Week 2 - Backend APIs and React Practice

**Gayathri V** | B.E. CSE (Cybersecurity), currently pursuing, 2025-2029.

This submission covers both supplied briefs: the backend Week 2 assignment and the separate React practice set.

## Requirements covered

| Brief | Requirement | Implementation |
| --- | --- | --- |
| Backend assignment 1 | MongoDB to-do REST API | `/api/tasks` CRUD with owner isolation, validation and pagination |
| Backend assignment 2 | Registration, login, bcrypt and JWT | `/api/auth/register`, `/login`, `/me` |
| Mini project | Secure notes backend | `/api/notes` CRUD, JWT protection, per-user ownership |
| Practice 1 | Product info component | `frontend/src/components/ProductCard.jsx` |
| Practice 2 | Props and state | Product props, quantity selection and basket totals |
| Practice 3 | Add/delete to-do app | `/todos`, with completion and localStorage persistence |
| Practice 4 | React Router navigation | `/`, `/products`, `/todos`, `/workspace` |
| Practice 5 | CSS modules | `App.module.css`, `ProductCard.module.css` |

## Quick demo - no MongoDB setup needed

Requires **Node.js 20.19+** and npm. Node.js 24 was used for verification.

```bash
npm ci
npm run build
npm run dev:demo
```

Open **http://localhost:3000**. The demo starts a real, temporary MongoDB process using mongodb-memory-server and a generated signing secret. The first run downloads a MongoDB binary. **Demo data is deleted when the process stops.** This mode is for learning and testing only.

## Run with persistent MongoDB

1. Run MongoDB locally, or create a MongoDB Atlas database and obtain its connection URI.
2. Copy `backend/.env.example` to `backend/.env`.
3. Set `MONGODB_URI` and a random `JWT_SECRET` of at least 32 bytes. Generate a secret with:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

4. Start the built application:

```bash
npm ci
npm run build
npm start
```

The backend serves both the React build and `/api` routes on port 3000. MongoDB persists application data according to your database configuration. Keep `.env` out of GitHub.

For separate development terminals, use `npm run dev:api` and `npm run dev:web`. Vite listens on port 5173 and proxies `/api` to port 3000. Set `CLIENT_ORIGIN` to the browser origin if you change it. Start scripts are development examples; production hosting also needs HTTPS, a process manager, database credentials and appropriate infrastructure configuration.

## API routes

| Method | Route | Purpose | Authentication |
| --- | --- | --- | --- |
| GET | `/api/health` | Database readiness | Public |
| POST | `/api/auth/register` | Register and receive JWT | Public |
| POST | `/api/auth/login` | Sign in and receive JWT | Public |
| GET | `/api/auth/me` | Current profile | Bearer JWT |
| GET / POST | `/api/tasks` | List / create tasks | Bearer JWT |
| GET / PATCH / DELETE | `/api/tasks/:id` | Read / update / delete task | Bearer JWT |
| GET / POST | `/api/notes` | List / create notes | Bearer JWT |
| GET / PATCH / DELETE | `/api/notes/:id` | Read / update / delete note | Bearer JWT |

Send `Content-Type: application/json`. Protected routes require `Authorization: Bearer <token>`.

Register example:

```json
{"name":"Demo Student","email":"student@example.com","password":"ExamplePassword123!"}
```

Task example:

```json
{"title":"Practice Express routing","description":"Complete Week 2","priority":"high","completed":false}
```

Note example:

```json
{"title":"MongoDB notes","content":"Documents are stored in collections.","tags":["database"],"pinned":true}
```

Lists return `{data, pagination}`. Use `?page=1&limit=20`; maximum limit is 100. Tasks support `?completed=true` or `false`. Individual create/read/update responses return `{data}`. Deletes return 204 with no body. Errors use `{error}` and meaningful 400/401/404/409/413/429/500 status codes.

## Authentication and authorization

- bcrypt hashes passwords with cost 12. Hashing is one-way, rather than reversible password encryption.
- Passwords require at least 8 characters and at most 72 UTF-8 bytes.
- JWTs expire after one hour and use an explicit HS256 algorithm, issuer and audience.
- The API checks the authenticated user and includes the owner in every resource query.
- Client-supplied owner IDs and unknown resource fields are rejected.
- Tokens stay in React memory. Refresh signs the UI out; the database data remains in persistent mode.
- Sign-out clears the browser token; issued JWTs remain valid until expiry. There is no refresh token, revocation list, password reset or email verification.
- Helmet, bounded JSON bodies and rate limits are included. Rate limits use process memory and need a shared store in a multi-instance deployment.

## Tests and Postman

```bash
npm test
```

The test suite launches a temporary real MongoDB instance and checks CRUD, hashing, login, token expiry handling, validation, pagination and cross-user access isolation. It never connects to your configured production database.

Import `postman/Week-2.postman_collection.json` and `postman/Week-2.postman_environment.json` into Postman. Select the environment and run the collection in order. It creates a unique demo account, saves the token and IDs, exercises both APIs, and removes the created tasks and notes. The demo user remains for inspection.

With the backend running, execute the same collection with Postman's Newman CLI:

```bash
npm run test:postman
```

## What to review

- `backend/src/models.js`: MongoDB schemas and indexes.
- `backend/src/app.js`: routes, authentication and owner-scoped database queries.
- `backend/src/validation.js`: whitelisted fields and input checks.
- `frontend/src/App.jsx`: routing, product state and browser to-do app.
- `frontend/src/ApiWorkspace.jsx`: authenticated API integration.
- `docs/assignment-report.pdf`: written submission and React practice explanations.
- `docs/VALIDATION.md`: recorded checks and limitations.

## Screenshots

![Overview](docs/overview-desktop.png)

![React practice](docs/products-desktop.png)

![Authenticated notes workspace](docs/workspace-desktop.png)

The React product catalog is practice data and does not process purchases. The browser to-do list is separate from MongoDB API tasks. No live hosting is implied by the GitHub source link.
