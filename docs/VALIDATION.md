# Week 2 validation

## Automated backend tests

`npm test` passed: **16 tests, 0 failures**, using Node's test runner, Supertest and a real temporary MongoDB 7.0.24 process.

Covered configuration validation, MongoDB readiness, password hashing, duplicate email, login/profile, input validation, missing/expired/invalid tokens, task and note CRUD, cross-user ownership, pagination and completion filtering, malformed/oversized JSON, deleted accounts and authentication rate limiting.

## Postman collection

Executed with Newman's Postman collection runner against the demo API on port 3001: **18 requests and 24 assertions, 0 failures**. The checked-in postman-summary.json contains the run statistics. Demo token values and response bodies are excluded from the report.

## Browser checks

Chromium and Playwright passed navigation and direct route loading, product quantity/basket calculations, local to-do creation/completion/deletion and reload persistence, registration, invalid and valid login, notes creation/editing/pinning, API task creation/completion/deletion, sign-out and sign-in with MongoDB data retained, and the fallback route.

No horizontal overflow was found on the four main routes at 375, 768 and 1440 pixels. No JavaScript page errors occurred during the successful run. Desktop and mobile screenshots are included.

## Build and report

`npm run build` passed with Vite 6 and React 19. React Router's use-client directives were ignored by the Vite browser bundler; the generated app passed the browser checks. The three-page assignment PDF was rendered and visually inspected.

## Practical limits

The tests use temporary MongoDB, not an Atlas deployment. Persistent storage is supported by Mongoose through MONGODB_URI, but no personal database credentials were supplied or deployed. The demo drops data on shutdown. GitHub hosts the source, not a running backend service. Review README.md for startup commands and the documented authentication limitations.
