# AGENT.md — 60-Day Job Switch Tracker

## 1. Project Overview

Build and maintain a personal productivity application that helps a software developer prepare for a job switch within 60 days.

The application should provide a realistic, sustainable system to track:

- Daily technical preparation
- JavaScript, React, TypeScript and Full Stack learning
- Java-based DSA practice
- Practical coding
- Interview preparation and mock interviews
- SprintIQ project development
- Job applications and interview pipeline
- Weekly progress and consistency

**Primary objective:** Achieve interview readiness and secure a better software development opportunity within 60 days.

The application must prioritize consistency over unrealistic daily study targets.

---

## 2. User Profile and Preparation Strategy

- Experience: Approximately 2.5 years.
- Primary expertise: React, JavaScript, testing and Micro Frontends.
- Areas requiring revision: TypeScript, Node.js, databases, Docker and AWS.
- Primary career track: React Developer / Frontend Developer / Full Stack Developer.
- Secondary track: Java and Spring Boot.
- Available preparation time: Approximately 30 minutes after office on busy days, with additional time on weekends.

### Learning Priorities

1. JavaScript advanced concepts
2. React advanced concepts and architecture
3. TypeScript
4. Frontend testing
5. Node.js and Express
6. REST APIs, JWT and authentication
7. PostgreSQL and Prisma
8. System design and Micro Frontends
9. Docker, AWS and deployment
10. DSA using Java

Do not dilute the primary React and Full Stack preparation track by spending excessive time on secondary technologies.

---

## 3. Application Modules

### A. Dashboard

Display the following metrics:

- Current plan day out of 60
- Current preparation phase
- Study consistency percentage
- DSA problems solved out of 64
- Total job applications
- Weekly progress

Dashboard metrics must be calculated from actual tracker data.

### B. Daily Execution Tracker

Provide three preparation modes.

| Mode | Duration | Purpose |
|---|---:|---|
| Minimum | 20 minutes | Maintain consistency |
| Normal | 75–90 minutes | Standard preparation |
| High | 2 hours | Deep preparation |

#### Minimum Mode
- 10 minutes: DSA practice or revision.
- 10 minutes: Technical revision.

#### Normal Mode
- 20 minutes: Java DSA.
- 30 minutes: Main technical topic.
- 15 minutes: Practical coding.
- 10–15 minutes: Interview speaking or revision.

#### High Mode
- 30 minutes: Java DSA.
- 45 minutes: Technical learning.
- 30 minutes: Practical coding and testing.
- 15 minutes: Interview speaking.
- 20 minutes: SprintIQ or job search.

Requirements:
- Allow users to select an energy mode.
- Display tasks dynamically according to the selected mode.
- Allow individual task completion.
- Save daily reflections and blockers.
- Display daily completion percentage.
- Allow users to revisit previous dates.
- Preserve daily progress when changing dates.

### C. 60-Day Roadmap

Organize preparation into four phases.

**Phase 1: Days 1–14 — Fundamentals**
- JavaScript
- React
- TypeScript
- Testing
- Arrays and strings in Java

**Phase 2: Days 15–28 — Full Stack**
- Node.js
- Express
- REST APIs
- JWT authentication
- PostgreSQL
- Prisma
- Core DSA patterns

**Phase 3: Days 29–42 — Engineering Interviews**
- Frontend system design
- Backend system design
- Micro Frontends
- Docker
- AWS
- Nginx
- Mock interviews

**Phase 4: Days 43–60 — Interview Execution**
- Technical revision
- Timed DSA practice
- Mock interviews
- Job applications
- Recruiter follow-ups
- HR and offer discussions

Do not prevent users from starting job applications before Phase 4.

### D. Weekly Review

Track:

- DSA problems solved
- Quality applications sent
- Mock interviews completed
- SprintIQ development sessions
- Weekly achievements
- Challenges and blockers
- Adjustments for the following week

Weekly targets:

| Metric | Target |
|---|---:|
| Study days | 5–6 |
| DSA problems | 6–8 |
| Technical topics | 2–3 |
| SprintIQ sessions | 2 |
| Applications | 5–10 |

Targets should guide progress, not create unnecessary pressure.

### E. Job Search Pipeline

Track:

- Total applications
- Recruiter calls
- Technical interview rounds
- HR/final rounds
- Total DSA problems
- Total mock interviews

The pipeline should support future expansion into individual application records, including company, role, application date, status, interview date and notes.

### F. Calendar

Provide a 60-day calendar.

Requirements:
- Weekly navigation.
- Date selection.
- Daily completion indicators.
- Ability to view and edit previous check-ins.
- Green indicator for completed minimum-effort days.
- Blue indicator for the currently selected date.

### G. Data Management

The current implementation uses browser localStorage.

Requirements:
- Persist tracker data across browser refreshes.
- Export data as JSON.
- Reset data with confirmation.
- Preserve existing records when adding new features.
- Validate imported or modified data if import functionality is introduced.

Current storage key:

`jobSwitch60Tracker_v1`

---

## 4. Consistency Rules

The application must reinforce these principles:

1. Never miss twice.
2. Return with a 20-minute minimum after missing a day.
3. Do not accumulate missed tasks as a backlog.
4. Every technical study session should produce a practical output.
5. Attend interviews even when preparation is incomplete.
6. Use interview feedback to improve future preparation.
7. Focus on sustainable progress instead of perfection.

---

## 5. Technical and Development Guidelines

Follow these principles when modifying the application:

- Keep the interface responsive and mobile-friendly.
- Use reusable components.
- Maintain clear separation between UI, business logic and data management.
- Avoid duplicated business logic.
- Keep calculations consistent across dashboard, calendar and weekly reviews.
- Use accessible labels and controls.
- Handle empty, invalid and missing data safely.
- Do not introduce unnecessary dependencies.
- Preserve existing functionality unless explicitly requested otherwise.
- Avoid breaking existing localStorage data.
- Keep code readable and maintainable.

### UI Guidelines

- Clean, modern dashboard.
- Light background and white cards.
- Consistent spacing and typography.
- Clear progress indicators.
- Minimal visual clutter.
- Responsive layouts.
- Accessible color contrast.

---

## 6. Important Business Rules

1. The plan duration is exactly 60 days.
2. The start date must be configurable.
3. Day numbers must be calculated relative to the configured start date.
4. Minimum mode requires completion of both tasks to count as a protected habit day.
5. Daily task completion and consistency must be calculated from saved records.
6. Weekly reviews must be associated with the correct plan week.
7. Changing energy mode must not accidentally overwrite another date's records.
8. Completed progress must survive page refreshes.
9. Exported JSON must contain all tracker data.
10. Reset operations must require explicit confirmation.

---

## 7. AI Agent Working Instructions

When implementing any new feature or modifying existing functionality:

1. First inspect the existing project structure and implementation.
2. Understand the existing business rules and data model.
3. Identify the impact on existing functionality.
4. Propose an implementation plan before coding.
5. Prefer reusing existing components and utilities.
6. Avoid unnecessary refactoring.
7. Implement incrementally.
8. Validate the affected functionality.
9. Check responsive behavior.
10. Summarize the changes and testing results.

### Expected Response After Implementation

Provide:

- Feature implemented
- Files changed
- Business logic changes
- Testing performed
- Known issues or limitations
- Suggested next step

---

## 8. Product Philosophy

This application is not intended to become another complicated project-management tool.

Its purpose is to help the user execute a focused 60-day career transition plan.

**Prioritize:**
- Consistency over intensity.
- Practical coding over passive watching.
- Interview readiness over endless learning.
- Quality applications over random applications.
- Measurable progress over motivational dashboards.

Every feature should directly contribute to the user's job-switch objective.