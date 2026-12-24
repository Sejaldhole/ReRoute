# ReRoute API

The API uses JSON. Authenticated endpoints require `Authorization: Bearer <JWT>`.

## Authentication

### POST /api/auth/register
- Authentication: Not required
- Body: `{ "name": "Alex Rivera", "email": "alex@example.com", "password": "secret1", "phone": "", "organizationName": "" }`
- Success: `201` with `{ success, message, token, user }`
- Errors: `400` invalid data, `409` existing email, `500` registration failure

### POST /api/auth/login
- Authentication: Not required
- Body: `{ "email": "alex@example.com", "password": "secret1" }`
- Success: `200` with `{ success, message, token, user }`
- Errors: `400` missing fields, `401` invalid credentials, `403` suspended account

### GET /api/auth/me
- Authentication: Required
- Success: `200` with `{ success, user }`
- Errors: `401` missing/invalid/expired token, `403` suspended account

## Listings

### GET /api/listings
- Authentication: Required
- Query: `search`, `category`, `condition`, `location`, `minPrice`, `maxPrice`, `page`, `limit`, `sort`
- Success: `200` with active listings and pagination
- Errors: `400` invalid filter, `500` retrieval failure

### POST /api/listings
- Authentication: Required
- Body: `title`, `description`, `category`, `materialType`, `condition`, `quantity`, `availableQuantity`, `unit`, `price`, `location`, `imageUrls`, `status`
- Success: `201` with `{ success, message, listing }`
- Errors: `400` invalid listing data, `500` creation failure

### GET /api/listings/mine
- Authentication: Required
- Query: `search`, `category`, `status`, `page`, `limit`
- Success: `200` with listings, provider summary, pagination

### GET /api/listings/:id
- Authentication: Required
- Success: `200` with listing
- Errors: `400` invalid ID, `404` not found/inactive, `403` authorization failure

### PUT /api/listings/:id
- Authentication: Required; owner only
- Body: Any editable listing fields
- Success: `200` with updated listing
- Errors: `400` invalid quantity or data, `403` non-owner, `404` not found

### DELETE /api/listings/:id
- Authentication: Required; owner only
- Success: `200` after soft removal
- Errors: `403` non-owner, `404` not found

## Requests

### POST /api/requests
- Authentication: Required
- Body: `{ "listingId": "<id>", "requestedQuantity": 5, "message": "Optional" }`
- Success: `201` with request and provider notification
- Errors: `400` own listing/invalid quantity, `404` active listing unavailable, `409` duplicate active request

### GET /api/requests/sent
- Authentication: Required
- Query: `status` optional
- Success: `200` with seeker requests

### GET /api/requests/received
- Authentication: Required
- Query: `status` optional
- Success: `200` with provider requests

### GET /api/requests/:id
- Authentication: Required; participant or admin
- Success: `200` with request
- Errors: `403` unauthorized, `404` not found

### PATCH /api/requests/:id/accept
- Authentication: Required; listing provider
- Success: `200` and decremented available quantity
- Errors: `409` invalid status/insufficient stock, `403` non-provider

### PATCH /api/requests/:id/reject
- Authentication: Required; listing provider
- Success: `200`
- Errors: `409` invalid status, `403` non-provider

### PATCH /api/requests/:id/cancel
- Authentication: Required; seeker
- Success: `200`; restores accepted stock
- Errors: `409` invalid status/already updated, `403` non-seeker

### PATCH /api/requests/:id/complete
- Authentication: Required; listing provider
- Success: `200`
- Errors: `409` not accepted/already completed, `403` non-provider

## Notifications

### GET /api/notifications
- Authentication: Required
- Success: `200` with notifications and unread count

### PATCH /api/notifications/:id/read
- Authentication: Required; recipient only
- Success: `200` with notification and unread count
- Errors: `404` missing notification

### PATCH /api/notifications/read-all
- Authentication: Required
- Success: `200` with zero unread count

## Reports

### POST /api/reports
- Authentication: Required
- Body: `{ "targetType": "listing|user", "targetId": "<id>", "reason": "Reason", "description": "Optional" }`
- Success: `201`
- Errors: `400` invalid/self-target, `404` target missing, `409` duplicate active report

### GET /api/reports/mine
- Authentication: Required
- Success: `200` with the reporter's reports

## Admin

All `/api/admin/*` endpoints require authentication and `accountType === "admin"`.

- `GET /api/admin/overview` - Verify admin access
- `GET /api/admin/dashboard` - Dashboard metrics
- `GET /api/admin/users` - Paginated users
- `PATCH /api/admin/users/:id/status` - Body `{ "status": "active|suspended" }`
- `GET /api/admin/listings` - Paginated listings
- `PATCH /api/admin/listings/:id/remove` - Remove listing
- `PATCH /api/admin/listings/:id/restore` - Restore listing
- `GET /api/admin/requests` - Paginated requests
- `GET /api/admin/reports` - Paginated reports
- `PATCH /api/admin/reports/:id` - Body `{ "status": "reviewed|resolved|dismissed", "action": "none|remove_listing|suspend_user", "adminNotes": "..." }`

Admin errors include `401` missing/invalid token, `403` non-admin or protected admin account, `400` invalid request data, `404` target not found, and `500` operation failure.

## Activity and impact

- `GET /api/activity/mine` - Authentication required; current user activity
- `GET /api/impact` - Public genuine platform totals
