# ReRoute

ReRoute is a full-stack MERN circular-economy marketplace that connects providers of surplus materials with seekers who can reuse them.

## Problem statement

Workshops, studios, and businesses often have usable surplus materials that are difficult to list or redistribute. Seekers such as students, makers, and small organizations need affordable access to reusable materials. ReRoute provides a moderated workflow for listing, discovery, quantity-controlled requests, and exchange tracking.

## Proposed solution

- Providers publish and manage surplus listings.
- Seekers search available materials and submit pickup requests.
- Providers accept, reject, cancel, or complete exchanges.
- Listing quantity is protected against negative and oversubscribed state.
- Administrators manage users, listings, requests, reports, and platform statistics.
- Members receive in-app notifications and can review their activity and submitted reports.

## Technology stack

### Frontend
- React
- Vite
- React Router
- Axios
- Lucide React
- Custom CSS design system

### Backend
- Node.js
- Express
- Mongoose
- MongoDB Atlas
- JSON Web Tokens
- bcryptjs

### Testing
- Jest
- Supertest

## Architecture

```text
React/Vite Client
  -> Axios API client
  -> JWT Bearer authorization
  -> Express routes
  -> Controllers and middleware
  -> Mongoose models
  -> MongoDB Atlas
```

React communicates with Express through `/api` endpoints. The Axios interceptor attaches the locally stored JWT to protected requests. Express verifies the token and loads the associated MongoDB user. Controllers enforce ownership and role rules, then read or write Mongoose documents.

## Folder structure

```text
RE-Route/
├── client/
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── pages/
│   │   ├── services/
│   │   └── styles/
│   └── package.json
├── server/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── tests/
│   └── package.json
├── API.md
└── README.md
```

## Setup

### Prerequisites
- Node.js and npm
- A MongoDB Atlas or local MongoDB database

### Frontend

```powershell
cd D:\RE-Route\client
npm install
npm run dev
```

### Backend

```powershell
cd D:\RE-Route\server
npm install
npm run dev
```

The default frontend URL is `http://localhost:5173`. The default API URL is `http://localhost:5000`.

## Environment variables

Use `.env.example` files as templates. Do not commit real secrets.

### Client
- `VITE_API_URL`

### Server
- `PORT`
- `MONGO_URI`
- `JWT_SECRET`
- `JWT_EXPIRES_IN`
- `CORS_ORIGIN`

The existing server `.env` and MongoDB configuration must not be overwritten or replaced.

## API endpoints

Complete endpoint documentation is in [API.md](API.md).

Main route groups:
- `/api/auth`
- `/api/listings`
- `/api/requests`
- `/api/notifications`
- `/api/reports`
- `/api/activity`
- `/api/admin`
- `/api/impact`

## Database models

- **User**: name, email, password, phone, organization, account type, status.
- **Listing**: title, description, category, condition, quantity, available quantity, unit, price, location, images, provider, status.
- **MaterialRequest**: listing, provider, seeker, requested quantity, unit, message, status.
- **Notification**: recipient, title, message, type, request reference, read status.
- **Report**: reporter, target type, target listing or user, reason, details, status, admin notes, reviewer.

## Role workflows

### Provider
1. Register or sign in.
2. Create a surplus listing.
3. Review incoming requests.
4. Accept or reject pending requests.
5. Mark accepted exchanges complete.

### Seeker
1. Register or sign in.
2. Browse and filter active listings.
3. Open material details and submit a quantity-controlled request.
4. Track the request.
5. Cancel pending or accepted requests while eligible.

### Admin
1. Sign in with an administrator account.
2. Review platform statistics.
3. Search and moderate users.
4. Remove or restore listings.
5. Review requests and reports.

## Request quantity logic

Pending requests do not immediately reduce stock. When a provider accepts a request, the backend uses a conditional MongoDB listing update to decrement `availableQuantity` only if enough stock remains. Request status transitions also use conditional updates. Stock restoration on cancellation is bounded by the listing's total quantity. Listing updates protect against a provider setting availability above the total quantity or below accepted reservations.

## Testing

Run backend tests:

```powershell
cd D:\RE-Route\server
npm test
```

Run frontend lint:

```powershell
cd D:\RE-Route\client
npm run lint
```

Create a frontend production build:

```powershell
cd D:\RE-Route\client
npm run build
```

## Assessment summary

ReRoute demonstrates authentication and role-based authorization, protected React routes, listing lifecycle management, marketplace search and filtering, quantity-controlled requests, atomic stock updates, notifications, reporting, admin moderation, and real MongoDB-backed analytics.

The live backend and frontend should be tested with MongoDB data and browser automation before claiming complete end-to-end assessment readiness. Automated browser testing and deployment have not been performed.
