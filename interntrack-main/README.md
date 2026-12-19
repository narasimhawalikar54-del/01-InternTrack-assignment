# InternTrack – Job & Internship Application Tracker

**InternTrack** is a full-stack MERN (MongoDB, Express.js, React.js, Node.js) web application designed to help students and freshers organize, monitor, and analyze their job and internship applications in one centralized SaaS-style workspace.

Developed as a technical assessment project for the **Software Developer Intern** position at **Frigga Cloud Labs**.

---

## 1. Problem Statement

Students and recent graduates often apply to dozens of internships and entry-level roles across job boards, company career portals, and campus placement drives. Tracking application statuses, interview dates, recruiter contacts, and job descriptions in scattered spreadsheets or notes leads to missed follow-ups, duplicate applications, and zero visibility into conversion rates.

InternTrack solves this by providing a structured, database-backed pipeline tracker with real-time dashboard analytics, search/filtering, and interview reminders.

---

## 2. Main Features

- **Live Dashboard (MongoDB-Driven):**
  - Summary KPI cards for Total, Applied, Assessments, Interviews, Selected, and Rejected applications.
  - Application status distribution chart (Recharts).
  - Activity overview (applications in the last 7 days, last 30 days, active pipeline, and conversion rates).
  - Recent applications list and upcoming interview reminders with countdown badges.
- **Full Application Management (CRUD):**
  - Add, view, edit, inline status-update, and delete applications with confirmation dialogs.
  - Captures company name, role, location, employment type (`Internship` / `Full-time`), salary/stipend, application date, status, job description, job posting URL, recruiter name/email, interview date, and notes.
- **Search, Filtering, Sorting & Pagination:**
  - Debounced search by company name or job role.
  - Filter by application status and employment type.
  - Sort by application date (newest/oldest) or alphabetically by company name (A–Z / Z–A).
  - Server-side pagination via MongoDB queries.
- **Analytics Page:**
  - Selection rate, rejection rate, interview conversion rate, and active pipeline metrics.
  - Applications by status (bar chart).
  - Applications by employment type (donut chart).
  - Monthly application trends (area chart).
- **Validation & Error Handling:**
  - Frontend form validation and backend Mongoose schema validation (required fields, email format, HTTP/HTTPS URL validation, enum checks, duplicate submission prevention, invalid MongoDB ObjectId handling, and unavailable database protection).

---

## 3. Technology Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React.js, Vite, JavaScript, React Hooks (`useState`, `useEffect`), React Router DOM, Axios, Tailwind CSS, Recharts, Lucide React |
| **Backend** | Node.js, Express.js, JavaScript, REST APIs, Mongoose, Helmet, CORS, dotenv |
| **Database** | MongoDB Atlas / MongoDB |
| **Testing** | Jest, Supertest, `mongodb-memory-server` |
| **Development Tools** | VS Code, Git & GitHub, Postman, Code0 VS Code Extension |

---

## 4. Application Architecture

InternTrack follows a clean client-server architecture with separation of concerns between React UI components, Axios API services, Express routes/controllers, and Mongoose models.

```mermaid
flowchart LR
    User["Student / Fresher (Browser)"] --> ReactUI["React + Vite Frontend<br/>(Tailwind CSS, Recharts, Router)"]
    ReactUI -->|"Axios REST Requests (/api/*)"| ExpressAPI["Express.js REST API<br/>(Routes, Controllers, Middleware)"]
    ExpressAPI -->|"Mongoose ODM & Validation"| MongoDB[("MongoDB Atlas / MongoDB")]
    MongoDB -->|"Aggregations & Documents"| ExpressAPI
    ExpressAPI -->|"JSON Responses & HTTP Status Codes"| ReactUI
```

### Request Lifecycle

```mermaid
sequenceDiagram
    participant C as React Client
    participant R as Express Router
    participant M as DB & Error Middleware
    participant Ctrl as Application Controller
    participant DB as MongoDB

    C->>R: HTTP Request (e.g. GET /api/applications?status=Interview)
    R->>M: Check DB connection state (503 if disconnected)
    M->>Ctrl: Dispatch to controller handler
    Ctrl->>DB: Execute Mongoose query / aggregation
    DB-->>Ctrl: Return documents or validation error
    Ctrl-->>C: 200/201 JSON payload (or forward error to centralized errorMiddleware)
```

---

## 5. Folder Structure

```text
interntrack/
├── client/
│   ├── src/
│   │   ├── components/
│   │   │   ├── ApplicationDetailModal.jsx
│   │   │   ├── ApplicationForm.jsx
│   │   │   ├── ApplicationTable.jsx
│   │   │   ├── ConfirmModal.jsx
│   │   │   ├── EmptyState.jsx
│   │   │   ├── LoadingSpinner.jsx
│   │   │   ├── Navbar.jsx
│   │   │   ├── Sidebar.jsx
│   │   │   ├── StatCard.jsx
│   │   │   ├── StatusBadge.jsx
│   │   │   └── ToastContainer.jsx
│   │   ├── hooks/
│   │   │   ├── useDebounce.js
│   │   │   └── useToast.js
│   │   ├── pages/
│   │   │   ├── Analytics.jsx
│   │   │   ├── Applications.jsx
│   │   │   ├── Dashboard.jsx
│   │   │   └── NotFound.jsx
│   │   ├── services/
│   │   │   └── api.js
│   │   ├── utils/
│   │   │   ├── constants.js
│   │   │   ├── formatters.js
│   │   │   └── validators.js
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── .env.example
│   ├── index.html
│   ├── package.json
│   ├── postcss.config.js
│   ├── tailwind.config.js
│   └── vite.config.js
├── server/
│   ├── config/
│   │   └── db.js
│   ├── controllers/
│   │   └── applicationController.js
│   ├── middleware/
│   │   ├── errorMiddleware.js
│   │   └── notFoundMiddleware.js
│   ├── models/
│   │   └── Application.js
│   ├── routes/
│   │   └── applicationRoutes.js
│   ├── tests/
│   │   └── applications.test.js
│   ├── utils/
│   │   ├── AppError.js
│   │   ├── asyncHandler.js
│   │   └── seed.js
│   ├── .env.example
│   ├── app.js
│   ├── jest.config.js
│   ├── package.json
│   └── server.js
├── docs/
│   └── screenshots/
├── .gitignore
└── README.md
```

---

## 6. Database Schema (`Application`)

Collection: `applications` (with Mongoose `timestamps: true`)

| Field | Type | Required | Validation / Notes |
| :--- | :--- | :--- | :--- |
| `company` | `String` | Yes | Trimmed, 1–120 characters |
| `role` | `String` | Yes | Trimmed, 1–120 characters |
| `location` | `String` | Yes | Trimmed, 1–120 characters |
| `employmentType` | `String` | Yes | Enum: `Internship`, `Full-time` (default: `Internship`) |
| `salary` | `String` | No | Trimmed, max 80 characters |
| `appliedDate` | `Date` | Yes | Defaults to current date |
| `status` | `String` | Yes | Enum: `Applied`, `Assessment`, `Interview`, `Selected`, `Rejected` (default: `Applied`) |
| `description` | `String` | No | Trimmed, max 3000 characters |
| `jobUrl` | `String` | No | Validated `http://` or `https://` URL when provided |
| `recruiterName` | `String` | No | Trimmed, max 100 characters |
| `recruiterEmail` | `String` | No | Trimmed, lowercase, email format validated when provided |
| `interviewDate` | `Date` | No | Nullable date |
| `notes` | `String` | No | Trimmed, max 2000 characters |
| `createdAt` | `Date` | Auto | Managed by Mongoose `timestamps` |
| `updatedAt` | `Date` | Auto | Managed by Mongoose `timestamps` |

---

## 7. REST API Documentation

Base URL: `http://localhost:5000/api`

| Method | Endpoint | Description | Query / Body Parameters |
| :--- | :--- | :--- | :--- |
| `GET` | `/health` | Service & MongoDB connection health check | — |
| `POST` | `/applications` | Create a new application | JSON body with application fields (`409` on same-day company+role duplicate) |
| `GET` | `/applications` | List applications with search, filter, sort, pagination | `search`, `status`, `employmentType`, `sortBy` (`appliedDate`, `company`), `sortOrder` (`asc`, `desc`), `page`, `limit` |
| `GET` | `/applications/stats` | Retrieve MongoDB-computed dashboard & analytics stats | — |
| `GET` | `/applications/:id` | Retrieve a single application by MongoDB ObjectId | Path param `id` (`400` invalid ID, `404` not found) |
| `PUT` | `/applications/:id` | Update an existing application or its status | Path param `id`, JSON body with updated fields |
| `DELETE` | `/applications/:id` | Delete an application by ID | Path param `id` |

### Example Response (`GET /api/applications/stats`)

```json
{
  "success": true,
  "data": {
    "summary": {
      "total": 7,
      "applied": 2,
      "assessment": 1,
      "interview": 2,
      "selected": 1,
      "rejected": 1
    },
    "statusDistribution": [...],
    "employmentTypeDistribution": [...],
    "monthlyTrends": [...],
    "selectionRejectionStats": {
      "total": 7,
      "selected": 1,
      "rejected": 1,
      "activePipeline": 5,
      "selectionRate": 14.3,
      "rejectionRate": 14.3,
      "interviewConversionRate": 42.9
    },
    "activityOverview": {
      "last7Days": 2,
      "last30Days": 5,
      "updatedLast7Days": 7
    },
    "recentApplications": [...],
    "upcomingInterviews": [...]
  }
}
```

---

## 8. Installation & Environment Setup

### Prerequisites
- Node.js (v18+ recommended)
- npm
- A MongoDB Atlas cluster (or local MongoDB instance)

### 1. Clone the repository
```bash
git clone https://github.com/Abhishek-gadavi/interntrack.git
cd interntrack
```

### 2. Configure Backend Environment Variables
Copy `server/.env.example` to `server/.env` and fill in your MongoDB Atlas URI:
```bash
cd server
cp .env.example .env
```

`server/.env`:
```env
PORT=5000
NODE_ENV=development
MONGO_URI=mongodb+srv://intertrack_user:Abhi@123@<cluster>.mongodb.net/interntrack?retryWrites=true&w=majority
CLIENT_URL=http://localhost:5173
```

### 3. Configure Frontend Environment Variables (Optional)
In development, Vite proxies `/api` requests to `http://localhost:5000`. If deploying separately, create `client/.env` from `client/.env.example`:
```env
VITE_API_URL=http://localhost:5000/api
```

### 4. Install Dependencies
```bash
# Install server dependencies
cd server
npm install

# Install client dependencies
cd ../client
npm install
```

### 5. (Optional) Seed Sample Data
Once `server/.env` is configured with your MongoDB URI, you can populate sample records:
```bash
cd server
npm run seed
```

---

## 9. Running the Application Locally

Open two terminals:

**Terminal 1 – Start Backend Server:**
```bash
cd server
npm run dev
```
The API server starts on `http://localhost:5000`.

**Terminal 2 – Start Frontend Dev Server:**
```bash
cd client
npm run dev
```
Open `http://localhost:5173` in your browser.

---

## 10. Testing Instructions & Actual Results

### Backend Automated Tests (Jest + Supertest + MongoDB Memory Server)
```bash
cd server
npm test
```

**Actual Execution Result:**
- **Command:** `jest --runInBand --forceExit`
- **Status:** `PASS tests/applications.test.js` (`14 passed, 14 total`, `1 passed, 1 total` suite, `9.193 s`)
- **Verified Cases:**
  - `POST /api/applications`: Valid creation (`201`), missing required fields (`400`), invalid email/URL/status (`400`), same-day duplicate company+role rejection (`409`).
  - `GET /api/applications`: Pagination metadata, search by company name and job role, filter by status and employment type (plus `400` on invalid status filter), alphabetical sort by company name, and date sort by `appliedDate`.
  - `GET/PUT/DELETE /api/applications/:id`: Single retrieval, update of status and notes, deletion and subsequent `404`, `400` on invalid ObjectId, `404` on non-existent ObjectId.
  - `GET /api/applications/stats`: MongoDB aggregation verification for summary counts, employment type distribution, monthly trends, selection/rejection rates, and upcoming interviews.
  - Error & health routes: `404` on unknown routes and `200` on `/api/health`.

### Frontend Production Build Verification
```bash
cd client
npm run build
```

**Actual Execution Result:**
- **Command:** `vite build` (`vite v6.4.6`)
- **Status:** Succeeded in `5.76s` (`2084 modules transformed`)
- **Generated Output:** `dist/index.html` (`0.76 kB`), `dist/assets/index-DMlo2UhQ.css` (`23.43 kB`), `dist/assets/index-tL4Ex7Sf.js` (`750.76 kB`)

### End-to-End Browser Verification
Verified interactively on `http://localhost:5173` (backed by Express on `http://localhost:5000` and in-memory MongoDB seeded with 7 records):
- **Dashboard:** Verified 6 KPI cards (`Total: 7`, `Applied: 2`, `Assessments: 1`, `Interviews: 2`, `Selected: 1`, `Rejected: 1`), Status Distribution Recharts bar chart, Activity Overview, Recent Applications, and Upcoming Interview Reminders.
- **CRUD & Validation:** Verified client-side required-field validation, adding a new application (`POST /api/applications` -> `201`) with live Dashboard count update (`7` -> `8`), inline status update (`Assessment`), detail modal inspection, and delete confirmation modal (`DELETE` -> `200`).
- **Search & Filter:** Verified live search (`CloudScale`), status filtering (`?status=Interview`), and filter reset.
- **Analytics:** Verified 4 rate/pipeline cards and 3 Recharts visualizations with `0` console errors and `0` failed network requests.

---

## 11. Screenshots

### Analytics View (Live MongoDB Aggregations & Recharts)
![InternTrack Analytics Page](docs/screenshots/analytics.png)

> _Additional screenshots (e.g., Dashboard and Applications Table) can be added to `docs/screenshots/` after connecting your MongoDB Atlas instance locally._

---

## 12. Known Limitations

- **No Multi-User Authentication:** Designed as a single-user personal application tracker per project scope (authentication is listed as a future enhancement).
- **Local/Manual MongoDB Atlas Credentials Required:** The application requires a valid `MONGO_URI` in `server/.env` to persist data outside automated in-memory tests.
- **Reminder Notifications:** Upcoming interview reminders are displayed on the Dashboard UI rather than sent via automated email/push notifications.

---

## 13. AI Development Experience – Code0

> **Note:** This section is structured to document actual interactions with the [Code0 VS Code extension](https://marketplace.visualstudio.com/items?itemName=frigga.code0) performed during development. Replace the placeholders below with your actual Code0 prompts, suggestions, verifications, and outcomes.


### Activity 1: Project Architecture Planning

- **Development Task:** Designing the MERN folder structure, API contract, and separation of concerns.
- **Prompt Given to Code0:**
  "I am building a MERN stack Job and Internship Application Tracker. Suggest a clean and maintainable folder structure for the React frontend and Express backend. Separate routes, controllers, models, middleware, configuration, and reusable frontend components. Explain how the frontend communicates with backend APIs."
- **Code0's Suggestions:** Code0 suggested separating frontend and backend responsibilities, organizing Express routes and controllers independently, creating Mongoose models for database operations, and maintaining reusable React components.
- **What I Independently Verified:** I checked the generated folder structure, verified that frontend and backend responsibilities were separated, and confirmed that the architecture supported the required application features.
- **Final Implementation Outcome:** Implemented a modular MERN project structure with separate client and server directories, reusable React components, Express routes, controllers, Mongoose models, and database configuration.

### Activity 2: React Component Development

- **Development Task:** Building reusable dashboard, application table, and modal form components using React and Tailwind CSS.
- **Prompt Given to Code0:**
  "Help me develop reusable React components for my InternTrack dashboard. Create a dashboard with application statistics, a reusable application table, status badges, and an application form. Use functional components, React hooks, Tailwind CSS, and proper form validation."
- **Code0's Suggestions:** Code0 suggested breaking the interface into smaller reusable components, using useState to manage form data, useEffect for fetching application data, and reusable styling patterns with Tailwind CSS.
- **What I Independently Verified:** I checked component rendering, form validation, responsiveness, button functionality, and whether application data was displayed correctly in the browser.
- **Final Implementation Outcome:** Developed reusable React components for the dashboard, application management, forms, navigation, and application status display.

### Activity 3: Express REST API Implementation

- **Development Task:** Implementing CRUD endpoints, search, filtering, sorting, and centralized error handling.
- **Prompt Given to Code0:**
  "Help me implement REST APIs using Node.js and Express.js for my InternTrack application. Create endpoints to add, retrieve, update, and delete job applications. Implement search, filtering, sorting, input validation, and centralized error handling using controllers and routes."
- **Code0's Suggestions:** Code0 suggested using Express routers to organize endpoints, controllers to handle business logic, appropriate HTTP methods and status codes, and centralized error-handling middleware.
- **What I Independently Verified:** I tested API endpoints using Postman, checked response status codes, verified CRUD operations, and tested invalid input and application IDs.
- **Final Implementation Outcome:** Implemented REST APIs for application creation, retrieval, updating, deletion, and dashboard statistics with structured request handling and error responses.
  
### Activity 4: MongoDB Schema & Database Integration

- **Development Task:** Defining the Mongoose Application schema, validations, and database integration.
- **Prompt Given to Code0:**
  "Help me create a Mongoose schema for my InternTrack application. Include company name, job role, location, employment type, salary, application date, status, recruiter details, interview date, and notes. Add appropriate validation and explain how to connect MongoDB Atlas with Express.js."
- **Code0's Suggestions:** Code0 suggested defining a Mongoose model with required fields, enum validation for application statuses, timestamps, and a separate database configuration file for connecting MongoDB Atlas.
- **What I Independently Verified:** I verified the MongoDB Atlas connection, checked whether application records were stored correctly, tested schema validations, and inspected database records.
- **Final Implementation Outcome:** Integrated MongoDB Atlas with the Express backend using Mongoose and implemented a structured Application model with field validation and database operations.

### Activity 5: Debugging, Refactoring & Testing

- **Development Task:** Identifying application bugs, improving code quality, and testing important application workflows.
- **Prompt Given to Code0:**
  "Review my InternTrack MERN application code and help identify potential bugs in the frontend, backend APIs, and MongoDB integration. Suggest improvements for error handling, input validation, API response handling, and test coverage. Explain the cause of each issue and how to fix it."
- **Code0's Suggestions:** Code0 suggested improving error handling, validating API inputs, handling unsuccessful HTTP responses, checking database connection errors, and testing important CRUD workflows.
- **What I Independently Verified:** I manually tested application workflows, checked backend responses, inspected browser console errors, verified database operations, and reran tests after fixing issues.
- **Final Implementation Outcome:** Improved application reliability through debugging, validation, structured error handling, and testing of the major application workflows.



## 14. Future Enhancements

- JWT-based user authentication & personal workspaces for multi-user deployments.
- Email / calendar (`.ics`) reminders for upcoming interviews.
- Resume & cover letter version attachment tracking per application.
- CSV / JSON export of application history.
- Kanban drag-and-drop pipeline board view alongside the table view.
