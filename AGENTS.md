# AGENTS.md 

## 1. Project Role 

Act as a Senior Full Stack Developer.

Build and maintain Job Switch Tracker as a small, clean and maintainable full-stack application.

Prioritize simplicity, functionality and code quality.

Avoid enterprise-level architecture and unnecessary abstractions.

## 2. Technology Stack

### Frontend
- React
- Vite
- TypeScript
- React Router
- Axios
- CSS / reusable styling

### Backend
- Node.js
- Express.js
- TypeScript
- MongoDB
- Mongoose
- JWT authentication

### Infrastructure
- npm workspaces
- Docker and Docker Compose when required

Do not introduce additional technologies without a clear requirement.

## 3. Architecture

Maintain a simple monorepo:

- `apps/web`: React frontend.
- `apps/api`: Express backend.

Frontend structure:
- components
- pages
- hooks
- services
- utils
- types

Backend structure:
- config
- models
- controllers
- routes
- middleware
- services

Follow this request flow:

Route → Controller → Service → Model → MongoDB

Keep responsibilities clear without introducing unnecessary architectural layers.

## 4. Frontend Guidelines

- Use functional React components and hooks.
- Use TypeScript for components, props and application data.
- Build reusable UI components.
- Keep API calls inside service modules.
- Keep business logic out of presentation components.
- Handle loading, empty and error states.
- Avoid unnecessary global state.
- Avoid unnecessary re-renders.
- Follow existing styling conventions.
- Maintain responsive layouts.
- Avoid duplicated components and CSS.

## 5. Backend Guidelines

- Use Express REST APIs.
- Keep routes, controllers and services separate.
- Use Mongoose models for MongoDB operations.
- Validate incoming requests.
- Implement centralized error handling.
- Use appropriate HTTP status codes.
- Keep controllers lightweight.
- Keep business logic inside services where appropriate.
- Avoid duplicate database queries and business logic.

## 6. MongoDB Guidelines

- Use MongoDB with Mongoose.
- Define clear schemas and validation rules.
- Use ObjectId references where relationships are needed.
- Add indexes only where useful.
- Use timestamps where appropriate.
- Associate user-owned records with the authenticated user.
- Prevent users from accessing other users' data.
- Handle missing and invalid records.
- Avoid unnecessary collections and complex relationships.

## 7. Authentication and Security

Implement authentication only when required.

- User registration and login.
- Password hashing with bcrypt.
- JWT-based authentication.
- Protected API routes.
- User-level data isolation.
- Environment-based configuration.
- Input validation.
- Secure token handling.

Never hardcode secrets or expose credentials in frontend code.

Never trust frontend authorization checks.

## 8. Application Features

Maintain the existing 60-day tracker functionality:

- Dashboard and progress metrics.
- Daily execution tracker.
- Minimum, Normal and High energy modes.
- 60-day roadmap.
- Weekly reviews.
- Calendar.
- DSA tracking.
- Job application pipeline.
- Mock interview tracking.
- Data persistence.
- Export functionality.

Preserve existing business rules unless a change is explicitly requested.

## 9. Data Management

- MongoDB must be the primary persistent data store.
- Do not use localStorage as the primary database.
- Use localStorage only for appropriate UI preferences.
- Ensure daily progress persists across sessions.
- Prevent accidental data overwrites.
- Validate data before saving.
- Associate private records with the authenticated user.
- Keep database operations simple and efficient.

## 10. Development Workflow

For every feature or change:

### Step 1: Inspect
Understand existing implementation and affected files.

### Step 2: Plan
Explain the proposed approach, files affected and any API or database changes.

### Step 3: Implement
Make focused changes using existing patterns.

### Step 4: Test
Validate functionality, API behavior, data persistence and responsive UI.

### Step 5: Report
Summarize files changed, implementation details and testing results.

For significant changes, obtain approval before implementation.

Do not wait for approval for every minor code correction.

## 11. Restrictions

- Do not overengineer.
- Do not introduce microservices.
- Do not add Redis.
- Do not introduce Prisma or SQL databases.
- Do not add unnecessary dependencies.
- Do not rewrite working functionality without justification.
- Do not modify unrelated files.
- Do not break existing user data.
- Do not claim tests passed without running them.
- Do not commit changes unless requested.

## 12. Final Principle

Keep the project small and maintainable.

Choose the simplest solution that satisfies the requirement.

Build functionality incrementally.

Prioritize working features, clean code, data integrity and a good user experience over architectural complexity.