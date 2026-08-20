# Smart Task Queue — Backend Server & Planner

Backend API service and Dependency Planner for the Smart Task Queue application.

>  **Root Workspace**: For the full master documentation, root setup, and unified environment commands, please see the [Root README](../README.md).

---

## 🛠️ Tech Stack & Overview

- **Runtime & Framework**: Node.js (ES Modules), Express.js
- **Validation**: Zod schema validation middleware (`src/middleware/validate.js`)
- **Database**: MongoDB (`mongoose`) with **Automatic In-Memory Fallback**
- **Testing**: Node Native Test Runner (`node --test`) + `supertest`

---

##  Server Structure

```text
server/
├── src/
├── controllers/
│   └── taskController.js     # HTTP request handlers
├── db/
│   └── database.js          # Mongoose connection with automatic In-Memory fallback
├── middleware/
│   └── validate.js           # Zod schema validation
├── models/
│   └── Task.js              # Mongoose schema and virtual mapping
├── planner/
│   └── dependencyPlanner.js # Part A: Kahn's Topological Sort algorithm
├── routes/
│   └── taskRoutes.js         # Express endpoint definitions
├── services/
│   └── taskService.js        # Business logic & query methods
├── app.js                   # Express app setup & error handling
└── server.js                # Server entry point (Port 5000)
└── tests/
    ├── planner.test.js          # Part A unit tests
    └── tasks.test.js            # Part B API integration tests (Supertest)
```

---

##  Testing

Run backend tests using Node Native Test Runner & Supertest:

```bash
npm test
```

### Passing Test Summary
- **Part A (Planner Tests)**: 6 passed
- **Part B (API Integration Tests)**: 16 passed
- **Total Tests**: **22 / 22 Passed**
