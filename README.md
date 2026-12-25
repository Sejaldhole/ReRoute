# ReRoute – Waste Less. Create More.

ReRoute is a full-stack MERN circular-economy marketplace that connects providers of surplus materials with seekers who can reuse them.

The platform helps reduce material waste by making reusable surplus materials easier to list, discover, request, and exchange.

## Problem Statement

Workshops, studios, and businesses often have usable surplus materials that are difficult to list or redistribute. At the same time, students, makers, small businesses, and organizations need affordable access to reusable materials.

Without a common platform, these materials may remain unused or become waste even when someone else could benefit from them.

ReRoute aims to bridge this gap through a digital marketplace for surplus materials.

## Proposed Solution

ReRoute provides a platform where:

- Providers can publish and manage surplus material listings.
- Seekers can browse available materials and submit pickup requests.
- Providers can accept, reject, cancel, or complete exchange requests.
- Listing quantities are managed to prevent negative stock and oversubscription.
- Administrators can manage users, listings, requests, reports, and platform statistics.
- Members can receive in-app notifications and review their activity.

## Features and Functionality

### 1. User Authentication

- User registration and login.
- JWT-based authentication.
- Password hashing using bcryptjs.
- Protected routes for authenticated users.
- Role-based access for administrative functionality.

### 2. Provider Module

- Create surplus material listings.
- Add material details, descriptions, quantities, and other listing information.
- View and manage published listings.
- Receive requests from seekers.
- Accept or reject incoming requests.
- Cancel eligible requests.
- Mark accepted exchanges as completed after the material handover.

### 3. Seeker Module

- Browse available surplus materials.
- Search and explore material listings.
- View listing details and available quantities.
- Submit requests for required material quantities.
- Track submitted requests and their statuses.
- Cancel eligible requests.

### 4. Admin Module

- Manage platform users.
- Monitor and manage material listings.
- View and manage requests.
- Review submitted reports.
- Access platform activity and statistics.

### 5. Request and Quantity Management

ReRoute includes quantity management to prevent multiple requests from exceeding the available stock.

Example:

- A provider lists 100 kg of wood.
- A seeker requests 30 kg.
- When the provider accepts the request, the available quantity becomes 70 kg.
- If an accepted request is cancelled, the quantity is restored, subject to the listing's total quantity.
- When an exchange is marked completed, the quantity is not deducted again.

The backend validates stock before accepting a request so that the available quantity does not become negative.

### 6. Notifications and Activity

- In-app notifications for relevant platform activities.
- Activity tracking for users.
- Report submission and review functionality.

## Technologies Used

### Frontend

- React.js
- Vite
- React Router
- Axios
- Lucide React
- CSS

### Backend

- Node.js
- Express.js
- MongoDB
- Mongoose
- JSON Web Token (JWT)
- bcryptjs
- dotenv
- CORS

### Database

- MongoDB Atlas

### Testing

- Jest
- Supertest

### Development Tools

- Visual Studio Code
- Git
- GitHub
- npm

## Application Architecture

ReRoute follows a client-server architecture.

```text
             USER
               |
               v
       REACT + VITE FRONTEND
               |
               v
          AXIOS API CALLS
               |
               v
       EXPRESS.JS BACKEND
               |
       -------------------
       |        |        |
       v        v        v
     Routes  Middleware Controllers
               |
               v
          MONGOOSE ODM
               |
               v
          MONGODB ATLAS
```

### Architecture Explanation

1. The user interacts with the React frontend.
2. Axios sends HTTP requests to the backend REST APIs.
3. Express.js handles incoming API requests.
4. Middleware manages authentication and access control.
5. Controllers process application logic.
6. Mongoose communicates with MongoDB.
7. The backend sends the response to the frontend.

## Project Folder Structure

```text
ReRoute/
|
|-- client/
|   |-- public/
|   |-- src/
|   |   |-- components/
|   |   |-- pages/
|   |   |-- services/
|   |   |-- context/
|   |   |-- assets/
|   |   |-- App.jsx
|   |   |-- main.jsx
|   |-- package.json
|   |-- vite.config.js
|
|-- server/
|   |-- config/
|   |-- controllers/
|   |-- middleware/
|   |-- models/
|   |-- routes/
|   |-- tests/
|   |-- server.js
|   |-- package.json
|
|-- docs/
|   |-- screenshots/
|
|-- API.md
|-- README.md
|-- .gitignore
```

## Database Models

The application uses MongoDB with Mongoose models.

The main models include:

- **User:** Stores user account and profile information.
- **Listing:** Stores surplus material listing details and quantities.
- **MaterialRequest:** Stores requests submitted by seekers and their statuses.
- **Notification:** Stores in-app notification information.
- **Report:** Stores reports submitted through the platform.

## Application Workflow

### Provider Workflow

1. Register or log in.
2. Create a surplus material listing.
3. Publish the listing.
4. Receive requests from seekers.
5. Review the requested quantity.
6. Accept or reject the request.
7. Coordinate the material handover.
8. Mark the exchange as completed after handover.

### Seeker Workflow

1. Register or log in.
2. Browse available materials.
3. Select a suitable listing.
4. Enter the required quantity.
5. Submit a request.
6. Track the request status.
7. Coordinate pickup after acceptance.

### Admin Workflow

1. Log in through the administrative access.
2. View platform information.
3. Manage users and listings.
4. Monitor material requests.
5. Review submitted reports.
6. Access platform activity and statistics.

## API Overview

The backend provides REST API route groups for the following modules:

| API Route | Purpose |
|---|---|
| `/api/auth` | User authentication and registration |
| `/api/listings` | Material listing operations |
| `/api/requests` | Material request management |
| `/api/notifications` | Notification operations |
| `/api/reports` | Report management |
| `/api/activity` | User activity |
| `/api/admin` | Administrative operations |
| `/api/impact` | Impact-related information |

For additional API details, refer to [API.md](./API.md).

## Installation and Setup

### Prerequisites

Install the following before running the project:

- Node.js
- npm
- MongoDB Atlas account or a local MongoDB installation
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/Sejaldhole/ReRoute.git
cd ReRoute
```

### 2. Backend Setup

Open a terminal in the project root and run:

```bash
cd server
npm install
```

Create a `.env` file inside the `server` folder.

Add the following environment variables:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secret_key
JWT_EXPIRES_IN=7d
CORS_ORIGIN=http://localhost:5173
```

Replace the MongoDB connection string and JWT secret with your own values.

Start the backend:

```bash
npm run dev
```

The backend runs on:

```text
http://localhost:5000
```

### 3. Frontend Setup

Open another terminal in the project root:

```bash
cd client
npm install
```

Create a `.env` file inside the `client` folder:

```env
VITE_API_URL=http://localhost:5000/api
```

Start the frontend:

```bash
npm run dev
```

Vite will provide a local URL, usually:

```text
http://localhost:5173
```

Open the URL in your browser.

## Running Tests

### Frontend

From the `client` directory:

```bash
npm run lint
```

Build the frontend:

```bash
npm run build
```

### Backend

From the `server` directory:

```bash
npm test
```

The backend test suite uses Jest and Supertest.

## Screenshots

Add actual screenshots of the running application in the `docs/screenshots/` folder.

### 1. Landing Page

![ReRoute Landing Page](./docs/screenshots/01-landing-page.png)

### 2. Authentication

![Authentication](./docs/screenshots/02-authentication.png)

### 3. User Dashboard (After Login)

![User Dashboard](./docs/screenshots/03-user-dashboard.png)

### 4. Seeker Dashboard

![Seeker Dashboard](./docs/screenshots/04-seeker-dashboard1.png)
![Seeker Dashboard](./docs/screenshots/04-seeker-dashboard2.png)


### 5. Browse Available Materials

![Browse Materials](./docs/screenshots/05-browse-materials1.png)
![Browse Materials](./docs/screenshots/05-browse-materials2.png)
![Browse Materials](./docs/screenshots/05-browse-materials3.png)

### 6. Material Details and Request Submission

![Material Request](./docs/screenshots/06-material-request.png)

### 7. Provider Dashboard

![Provider Dashboard](./docs/screenshots/07-provider-dashboard.png)

### 8. Request Management

![Request Management](./docs/screenshots/08-request-management.png)

## AI-Assisted Development Experience

AI-assisted development was considered as part of the development workflow. Code0 was selected as the AI development assistant for supporting coding, debugging, and understanding the project.

The following are four specific tasks planned for Code0 assistance:

1. **Project Structure Understanding:** Use Code0 to understand the existing MERN project structure and identify the responsibilities of frontend and backend modules.

2. **REST API Development:** Use Code0 to assist with reviewing and implementing API operations for material listings and material requests.

3. **Request and Inventory Logic:** Use Code0 to review the request acceptance workflow, including stock validation, quantity updates, and cancellation handling.

4. **Debugging and Code Review:** Use Code0 to investigate errors, understand frontend-backend integration issues, and suggest code-quality improvements.

**Current status:** Code0 setup was attempted, but a CLI configuration issue prevented successful use during the initial development phase. The four tasks above are planned activities and are not being claimed as completed Code0 contributions.

## Future Enhancements

Possible future improvements include:

- Integrated pickup and delivery coordination.
- Online payment integration, if required.
- Real-time communication between providers and seekers.
- Advanced search and filtering.
- Environmental impact tracking and reporting.
- Additional analytics and recommendation features.

## Project Repository

GitHub Repository:

https://github.com/Sejaldhole/ReRoute

## Conclusion

ReRoute aims to make surplus materials more accessible by connecting people and organizations that have reusable materials with those who need them.

By providing material listings, request management, quantity validation, and administrative features, the platform supports reuse and encourages a more sustainable approach to resource management.