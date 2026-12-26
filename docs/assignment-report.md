# Week 2 Assignment and Practice Report

## Student: Gayathri V

B.E. Computer Science and Engineering (Cybersecurity), currently pursuing, 2025-2029.

## Scope

The submission covers two documents: Backend Development (Node.js, Express.js, MongoDB) and the separate Week 2 React Fundamentals practice set. The backend assignments and mini project share an Express application; React exercises are provided in a separate frontend workspace.

## Assignment 1: To-Do List REST API

The task API supports create, list, read, partial update and delete operations through /api/tasks and /api/tasks/:id. Each task includes an owner, title, description, completion status, priority and timestamps. Mongoose stores records in MongoDB, enforces schema rules and provides owner-based indexes.

POST creates a task and returns 201. GET returns a task or a paginated list. PATCH updates only permitted fields. DELETE returns 204. Lists support page and limit parameters and a completed filter. Invalid data returns 400. A missing or inaccessible resource returns 404. Every task query includes the authenticated owner so another account cannot read or alter the record.

## Assignment 2: User Authentication API

POST /api/auth/register validates the name, email and password, normalizes the email, hashes the password with bcrypt at cost 12, and creates the account. Duplicate emails return 409. POST /api/auth/login compares the password against the stored hash and returns a signed JWT on success. Invalid credentials return a generic 401 response.

Although the brief uses the phrase password encryption, passwords are protected with one-way hashing. The API never stores plaintext passwords or returns password hashes. Passwords require at least eight characters and must fit bcrypt's 72-byte UTF-8 input limit.

JWTs use HS256 through the established jsonwebtoken library. Verification checks the algorithm, signature, expiry, issuer and audience. Tokens expire after one hour. Middleware also verifies that the user account still exists. Protected routes require the Authorization: Bearer header. GET /api/auth/me returns only the current user's safe profile fields.

## Mini Project: Notes App Backend

The notes API implements POST and GET /api/notes plus GET, PATCH and DELETE /api/notes/:id. Each note has a title, content, optional tags, a pinned flag, an owner and timestamps. Pinned notes sort first. All routes require JWT authentication and scope database queries to the signed-in user.

The React API workspace demonstrates registration, login and note/task CRUD through fetch requests. Users can create and edit content, pin notes, complete tasks and delete their own items. Loading states, API errors, a signed-in label and empty states help explain what is happening.

## Practice 1: Product Information Component

ProductCard is a reusable React component that receives a product object and onAdd callback through props. It displays a product name, category, description, price and visual theme. Three sample products demonstrate reuse without duplicating the component.

## Practice 2: Props and State

Product props describe each card's content. A useState value controls its quantity selector. An Add to basket event sends the product and selected quantity to the parent, which updates the basket count and total using a functional state update. This demonstrates data passed down through props and events passed up through callbacks.

## Practice 3: React To-Do App

The /todos page has a controlled task input. Submitting a non-empty title appends a new task with a unique ID. Checkboxes toggle completion, and Delete removes the selected task. A completion count and empty state update dynamically. Tasks are saved in localStorage, with a visible message if storage is unavailable. This exercise is independent of the MongoDB task API.

## Practice 4: React Router

BrowserRouter provides client-side navigation. Routes map / to the overview, /products to product practice, /todos to the local task app and /workspace to the backend interface. NavLink marks the current page. An unknown route displays a fallback page. The built Express app serves the React entry page for direct navigation to frontend routes.

## Practice 5: CSS Modules

App.module.css and ProductCard.module.css provide scoped styling imported as JavaScript objects. Components use className values from those objects, reducing accidental style collisions. CSS Grid, Flexbox and media queries adapt the layouts for desktop, tablet and mobile screens. Form controls have labels and visible keyboard focus states.

## API Testing with Postman

The included collection registers a unique test account, signs in, reads the profile and performs task and note CRUD. Collection scripts save the token and resource IDs and assert expected status codes and response content. An environment file sets the base URL. Newman, the Postman collection runner, executes the same requests from the command line.

## Verification Approach

Node's test runner and Supertest exercise the Express application against a temporary real MongoDB process. Checks cover password hashing, duplicate accounts, valid and invalid login, expired tokens, resource CRUD, owner isolation, data validation, pagination, malformed JSON, deleted accounts and rate limits. Browser checks exercise React routing, product quantity and basket state, local to-do persistence and the signed-in backend workspace. The production frontend build is checked separately.

## Running and Data Storage

The quick demo starts a temporary MongoDB process using mongodb-memory-server and generates a local signing secret. Demo data is discarded on shutdown. Persistent usage requires MONGODB_URI and JWT_SECRET in backend/.env, followed by npm run build and npm start. The backend serves the frontend build and API on the same origin. Secrets are excluded from version control.

## Limitations and Learning Outcomes

The project demonstrates REST routing, MongoDB integration, password hashing, JWT authentication, authorization and React fundamentals. The local to-do exercise and backend tasks use different storage deliberately. Browser tokens live in memory; sign-out clears them locally but does not revoke a token already issued. Production additions such as email verification, password recovery, shared rate-limit storage, HTTPS deployment and token revocation are outside this assignment. The student should review the code and follow the internship's assistance and attribution policy before submission.
