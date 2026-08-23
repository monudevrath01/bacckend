# AI Usage Disclosure — Backend Server & Planner

This Node.js backend application and dependency planner was hand-written and developed primarily by me. AI tools were used minimally as a secondary assistant for minor checks and proofreading during development.

---

## Tools Used

- **ChatGPT / AI Assistant**: Used sparingly to:
  - Review potential edge cases for unit testing (e.g., cycle detection paths and duplicate node/dependency graphs).
  - Proofread and format markdown sections in `README.md`.
  - Double-check regex syntax for task validation (e.g., date inputs formatted as `YYYY-MM-DD`).

---

## Suggestion Rejected

- **Over-engineered Architecture / Repository Layers**:
  - **AI Suggestion**: The assistant initially suggested wrapping database access in abstract Repository classes, Factory interfaces, and Dependency Injection containers.
  - **Rejection Rationale**: I rejected this suggestion because this is a compact assessment. Adding repository abstractions and DI layers would have introduced unnecessary complexity. I kept the code simple, maintainable, and highly readable by using a direct **Route → Controller → Service → Database** architectural flow.

---

## Code Verification

All implementation logic, algorithms, and tests were written, reviewed, and verified manually by me:

1. **Manual Implementation**: Hand-written Kahn's topological sort algorithm, Zod validation schema middleware, Express router mappings, and dual-mode database connection helper (MongoDB + In-Memory Fallback).
2. **Automated Testing**: Wrote and executed 22 tests using the Node Native Test Runner (`node --test`) and Supertest for integration checking, obtaining a 100% pass rate.
3. **Local Runtime Verification**: Ran the API server locally (`npm run dev`) and manually tested all CRUD endpoints, status filtering, and priority recommendation sorting.

---

## Limitations

- **Scope**: Designed strictly within the scope of the backend technical assessment.
- **Authentication**: No authentication or user session management included.
- **Storage**: Uses MongoDB/Mongoose with an automatic In-Memory fallback rather than a production-scale distributed PostgreSQL or clusters.
- **Pagination**: Returns all filtered tasks in a single payload without pagination limits.
