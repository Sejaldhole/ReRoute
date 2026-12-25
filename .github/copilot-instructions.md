# ReRoute repository instructions

## Project layout and runtime

- This is a two-package MERN application: `client/` is a React/Vite SPA and `server/` is an Express/Mongoose API.
- Run frontend and backend separately; there is no root package or combined start script.
- Frontend defaults: `http://localhost:5173`.
- Backend defaults: `http://localhost:5000`; API routes are mounted below `/api`.
- API contract details are maintained in `API.md`.

## Setup and commands

Use PowerShell and run package-manager commands from the package directory.

```powershell
# Frontend
cd D:\RE-Route\client
npm install
npm run dev
npm run build
npm run lint
npm run preview

# Backend
cd D:\RE-Route\server
npm install
npm run dev
npm start
npm test
```

For the backend Jest suite, run a single file or test name:

```powershell
cd D:\RE-Route\server
npm test -- tests\models.test.js
npm test -- tests\authMiddleware.test.js
npm test -- --testNamePattern="rejects missing Bearer token"
```

Environment templates are `client/.env.example` and `server/.env.example`. Do not overwrite existing local `.env` or MongoDB configuration. Required server values include `PORT`, `MONGO_URI`, `JWT_SECRET`, `JWT_EXPIRES_IN`, and `CORS_ORIGIN`; the client uses `VITE_API_URL`.

## Architecture

- `client/src/App.jsx` owns nested React Router layouts and role guards. `AuthContext.jsx` is the session source of truth, backed by the `reroute_token` localStorage key and `/auth/me`.
- Frontend HTTP calls use `client/src/services/api.js`. It sets the Axios base URL from `VITE_API_URL`, adds `Authorization: Bearer <token>`, and clears the session on non-authentication `401` responses.
- Domain API wrappers live in `client/src/services/*Service.js`; reuse them rather than constructing unrelated Axios calls in pages.
- Backend startup and global middleware are in `server/server.js`. It exports the Express app for Supertest and starts listening only when run directly.
- Backend structure follows `routes -> middleware/controllers -> Mongoose models`. Admin routes apply both `protect` and `requireAdmin` to the entire router.
- Mongoose documents live in `server/models/`. Listings and material requests are the core marketplace entities; notifications, reports, and activity views are derived from those workflows.
- The public impact endpoint is registered directly in `server/server.js`; other route groups have dedicated route/controller modules.

## Backend conventions

- Server code is CommonJS: use `require`/`module.exports`, and place the entry point in `server/server.js`.
- API JSON responses use `{ success, ... }` and descriptive `message` fields. Preserve established HTTP status patterns: `400` validation, `401` missing/invalid token, `403` role/ownership, `404` missing resource, `409` state/conflict.
- `protect` verifies a Bearer JWT, reloads the current `User`, and rejects suspended accounts. Authorization rules are enforced in controllers as well as route middleware.
- Listing quantity invariants are repository-specific: `availableQuantity` must remain between zero and `quantity`. Pending requests do not reserve stock; acceptance decrements stock, cancellation restores accepted stock, and listing/request state transitions use guarded updates.
- `requestController.js` has MongoDB transaction/retry handling for concurrent request transitions. Preserve conditional updates and recheck listing/request state rather than reducing inventory with unguarded operations.
- Enums and validation source-of-truth live on Mongoose schemas, especially categories, conditions, units, listing statuses, and request statuses.
- Route parameter and filter values must be validated. API modules generally convert Mongoose validation and duplicate-key errors into consistent HTTP responses.

## Frontend conventions

- Client code is ES modules: use imports/exports and React function components.
- Routes use nested layouts and guarded route elements. Use `ProtectedRoute` for authenticated work and `requireAdmin` for the admin console; `GuestRoute` redirects already-authenticated users.
- Shared UI exports are provided through `components/ui/index.js`, and layout exports through `components/layout/index.js`; import shared components through those barrels where established.
- Components/pages have co-located CSS files for feature-specific styling, plus shared design tokens in `client/src/styles/tokens.css`.
- Keep JWT handling in `AuthContext` and `api.js`; do not duplicate token parsing or localStorage keys in feature components.
- Use current response shapes (`response.data.success`, `response.data.listings`, `response.data.request`, and similar) and handle loading/error states consistently with existing pages.

## Testing

- Jest and Supertest test the backend from `server/tests/`.
- Tests are run serially by the `test` script (`jest --runInBand`).
- `server.test.js` tests Express integration and HTTP error behavior. `authMiddleware.test.js` mocks `User.findById` and JWT behavior. `models.test.js` validates Mongoose document constraints without a database connection.
