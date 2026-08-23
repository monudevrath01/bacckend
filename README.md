# Smart Task Queue — Backend Server & Planner

A production-ready Express REST API service and dependency planning engine for the **Smart Task Queue** application. This service manages task state, computes valid execution orders, and recommends the next best task to work on.

---

##  Tech Stack & Overview

- **Runtime Environment**: Node.js (ES Modules)
- **Framework**: Express.js
- **Validation**: Zod schema validation middleware (`src/middleware/validate.js`)
- **Database**: MongoDB (`mongoose`) with **Automatic In-Memory Fallback**
- **Testing**: Node Native Test Runner (`node --test`) + `supertest` for API integration testing

---

##  Server Structure

```text
server/
├── src/
│   ├── controllers/
│   │   └── taskController.js     # HTTP request/response handlers
│   ├── db/
│   │   └── database.js          # Mongoose connection utility with in-memory fallback
│   ├── middleware/
│   │   └── validate.js           # Input data validation middleware using Zod
│   ├── models/
│   │   └── Task.js              # Mongoose Schema definition & schema transforms
│   ├── planner/
│   │   └── dependencyPlanner.js # Part A: Kahn's Topological Sort algorithm
│   ├── routes/
│   │   └── taskRoutes.js         # REST route endpoints mapped to controllers
│   ├── services/
│   │   └── taskService.js        # Business logic, DB operations & recommendation rules
│   ├── app.js                   # Express application setup
│   └── server.js                # Server listener entry point (Port 5000)
├── tests/
│   ├── planner.test.js          # Part A: Dependency planner unit tests
│   └── tasks.test.js            # Part B: API endpoint integration tests
├── .env.example                 # Template for environment variables
├── .gitignore                   # Files/folders to ignore in Git
├── AI_USAGE.md                  # AI tools usage disclosure
├── package.json                 # Project scripts, engines, and dependencies
└── package-lock.json            # Dependency tree lockfile
```

---

##  Database Architecture & Dual Storage Model

To guarantee immediate execution without local database configuration, the server implements a **Dual-Storage Architecture**:

1. **MongoDB Mode (`mongoose`)**: When a MongoDB instance is available (configurable via `MONGODB_URI` in `.env` or defaulting to `mongodb://127.0.0.1:27017/smart-task-queue`), the application stores and queries tasks using Mongoose.
2. **In-Memory Fallback Mode**: If MongoDB is not running, the database helper automatically detects connection failure during startup and falls back to an in-memory storage array. All APIs remain fully functional.

---

##  Getting Started & Installation

### 1. Prerequisites
- **Node.js**: v18.0.0 or higher
- **npm**: v9.0.0 or higher
- **MongoDB** *(Optional)*: Local or remote MongoDB server (In-Memory fallback active if unavailable)

### 2. Installation
Navigate to the `server/` folder and install dependencies:
```bash
cd server
npm install
```

### 3. Environment Configuration
Create a `.env` file in the `server/` root to customize the server parameters (optional):
```env
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/smart-task-queue
```

### 4. Running the Server
Run in development mode with automatic reload (nodemon):
```bash
npm run dev
```

Run in production mode:
```bash
npm start
```
The server will listen at **`http://localhost:5000`**.

---

##  Testing

Run backend tests using the Node.js Native Test Runner and Supertest:

```bash
npm test
```

### Test Suite Execution Summary
The test suite consists of 22 assertions verifying all core algorithms and REST endpoints:
- **Part A (Planner Tests)**: 6 unit tests covering:
  - Valid task ordering
  - Deterministic sort with independent tasks
  - Cycle detection (throwing clear errors)
  - Missing dependency errors
  - Self-dependency prevention
  - Empty task payload handling
- **Part B (API Integration Tests)**: 16 integration tests verifying:
  - Task creation and status defaults
  - Input field validations (Zod schemas)
  - Task filtering and retrieval
  - Status updates and error states
  - Deletion flows
  - Recommendation queue ordering rules

**Total Tests**: **22 / 22 Passed**

---

##  REST API Reference

### 1. Create Task
`POST /tasks`

**Request Payload:**
```json
{
  "title": "Implement API Integration Tests",
  "priority": "high",
  "status": "pending",
  "due_date": "2026-08-25",
  "estimated_hours": 4
}
```

**Response (`201 Created`):**
```json
{
  "id": "e9a1b8c2-3d4e-5f6a-7b8c-9d0e1f2a3b4c",
  "title": "Implement API Integration Tests",
  "priority": "high",
  "status": "pending",
  "due_date": "2026-08-25",
  "estimated_hours": 4,
  "created_at": "2026-08-20T19:35:00.000Z"
}
```

---

### 2. List Tasks
`GET /tasks`

Supports optional status filtering:
- `GET /tasks?status=pending`
- `GET /tasks?status=in_progress`
- `GET /tasks?status=completed`

**Response (`200 OK`):**
```json
[
  {
    "id": "e9a1b8c2-3d4e-5f6a-7b8c-9d0e1f2a3b4c",
    "title": "Implement API Integration Tests",
    "priority": "high",
    "status": "pending",
    "due_date": "2026-08-25",
    "estimated_hours": 4,
    "created_at": "2026-08-20T19:35:00.000Z"
  }
]
```

---

### 3. Get Next Recommended Task
`GET /tasks/next`

Returns the single top recommended pending task according to deterministic ordering rules.

**Response (`200 OK`):**
```json
{
  "id": "e9a1b8c2-3d4e-5f6a-7b8c-9d0e1f2a3b4c",
  "title": "Implement API Integration Tests",
  "priority": "high",
  "status": "pending",
  "due_date": "2026-08-25",
  "estimated_hours": 4,
  "created_at": "2026-08-20T19:35:00.000Z"
}
```

*If no pending tasks exist, returns `404 Not Found` with `{ "message": "No pending tasks available" }`.*

---

### 4. Update Task Status
`PATCH /tasks/:id/status`

**Request Payload:**
```json
{
  "status": "completed"
}
```

**Response (`200 OK`):** Returns the updated task object.

---

### 5. Delete Task
`DELETE /tasks/:id`

**Response (`200 OK`):**
```json
{
  "message": "Task deleted successfully"
}
```

---

## Part A — Dependency Planner Algorithm

The dependency planner (`src/planner/dependencyPlanner.js`) computes a valid topological sort ordering of tasks using **Kahn's Algorithm**.

### Complexity Analysis
- **Time Complexity**: $O(V + E)$ where $V$ is the total number of tasks and $E$ is the total number of dependency links.
- **Space Complexity**: $O(V + E)$ for graph representation and in-degree maps.

### Error Handling & Validation
- **Circular Dependencies**: Throws `Error: Circular dependency detected involving task [ID]`.
- **Missing Dependencies**: Throws `Error: Task [A] depends on unknown task [B]`.
- **Self-Dependencies**: Throws `Error: Task [A] cannot depend on itself`.

---

##  Part B — Task Recommendation Deterministic Rules

The recommendation engine sorts pending tasks using the following multi-attribute sorting criteria:

1. **Priority Weight (Descending)**: `critical` (4) > `high` (3) > `medium` (2) > `low` (1).
2. **Due Date Presence**: Tasks with a specified `due_date` take precedence over tasks without a `due_date`.
3. **Due Date (Ascending)**: Tasks with earlier due dates are recommended first.
4. **Created At (Ascending)**: Older tasks are prioritized over newer tasks.
5. **Task ID (Ascending)**: Deterministic final tie-breaker.

---

##  Declaration of AI Usage

In accordance with transparent development practices, all AI tooling interactions (including code generation, test crafting, and documentation formatting) are fully documented in [`AI_USAGE.md`](file:///d:/monu/main/server/AI_USAGE.md).
