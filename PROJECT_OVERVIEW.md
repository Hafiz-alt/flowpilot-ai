# FlowPilot AI

## AI-Powered Workflow Intelligence System for Software Teams

FlowPilot AI is a full-stack MCA placement project designed to help small
software teams organize delivery work and turn task-board data into practical
project insights. It combines project and task management with safe,
demonstrable AI-assisted workflows such as task breakdown, risk analysis,
daily standup summaries, and weekly reporting.

## 1. Problem Statement

Small software teams often manage requirements, implementation tasks,
priorities, blockers, and progress updates across disconnected tools or
informal communication. This makes it difficult to answer simple but important
delivery questions:

- What work is currently active or overdue?
- Which high-priority tasks need immediate attention?
- What blockers could affect delivery?
- How can a feature idea be translated into actionable tasks?
- How can managers prepare concise progress updates from the current board?

FlowPilot AI addresses this problem through a single owner-scoped workspace
that manages projects and tasks while using current task data to generate
useful workflow intelligence.

## 2. Target Users

FlowPilot AI is designed for:

- Small software development teams managing feature delivery.
- Project managers or team leads monitoring workload and deadlines.
- Student development teams working on structured project execution.
- Early-stage product teams that need simple project visibility without a
  complex enterprise platform.

## 3. Key Features

### Authentication and Access Control

- Credential-based signup and login with securely hashed passwords.
- HTTP-only signed session cookie for authenticated access.
- Role support through `ADMIN`, `MANAGER`, and `MEMBER`.
- The first registered user becomes an `ADMIN`; later signups become
  `MEMBER`.
- Protected dashboard and project pages.
- Owner-based project authorization: a user can only access and manage tasks
  for their own projects.

### Project Management

- Create owned projects with a name and optional description.
- Project lifecycle status support: `PLANNING`, `ACTIVE`, `COMPLETED`, and
  `ARCHIVED`.
- Project listing cards with status and created date.

### Task Management and Kanban Board

- Create tasks inside an owned project.
- Store task title, optional description, priority, optional due date, status,
  and optional assignee.
- Four Kanban stages: `TODO`, `IN_PROGRESS`, `REVIEW`, and `DONE`.
- Update task status through a simple, clear control.
- Color-coded task status and priority badges.

### Dashboard Analytics

- Total projects and active projects.
- Total tasks and completed tasks.
- Overdue task count.
- Pending high-priority task count.
- Task status summary by Kanban stage.
- Recent tasks from the user's projects.
- Urgent pending work, with overdue items highlighted.

### Demo Readiness

- Professional landing page and consistent signed-in navigation.
- Local demo credentials displayed on the login page.
- Repeatable seed data with realistic project and delivery scenarios.
- Clear empty states and status badges for an interview-friendly experience.

## 4. AI Features

All AI features operate inside an owned project and do not store generated
content in the database.

### AI Task Breakdown

The user describes a feature idea or requirement. FlowPilot AI generates
suggested implementation tasks with:

- Title
- Description
- Priority: `LOW`, `MEDIUM`, or `HIGH`

Each suggestion can be added to the Kanban board as a new `TODO` task.

### AI Sprint Risk Analysis

The system reviews the current project's tasks and produces:

- Risk level: `LOW`, `MEDIUM`, or `HIGH`
- Summary
- Key risks
- Recommended actions

It considers overdue tasks, pending high-priority work, upcoming due dates,
incomplete workload, and likely blockers.

### AI Standup Summary

The system generates a concise daily standup-style update with:

- Yesterday / completed work summary
- Today's focus
- Blockers
- Progress highlights
- Manager note

Because tasks currently do not store a separate completion timestamp, tasks
marked `DONE` represent recorded completed work for this summary.

### AI Weekly Report

The system creates a professional project update containing:

- Executive summary
- Completed work
- In-progress work
- Pending work
- Risks and blockers
- Next week plan
- Overall status: `ON_TRACK`, `AT_RISK`, or `CRITICAL`

This feature is intended for project review meetings and progress
presentations. PDF/download export is intentionally outside the current scope.

## 5. Tech Stack

| Area | Technology |
| --- | --- |
| Frontend | Next.js 16 App Router, React 19, TypeScript |
| Styling | Tailwind CSS, shadcn/ui styling approach, Lucide icons |
| Backend | Next.js Server Actions and server-rendered App Router pages |
| Authentication | Credential authentication, `bcryptjs`, `jose` JWT session cookie |
| Database | PostgreSQL |
| ORM | Prisma ORM 7 with PostgreSQL driver adapter |
| AI Provider | Groq API, configured optionally through environment variables |
| Validation/Fallback | Typed response normalization and deterministic local AI fallback |
| Local Demo Database Tooling | Embedded PostgreSQL development runtime when a PostgreSQL installation is unavailable |

## 6. Database Models

### User

Represents an authenticated account.

| Field | Purpose |
| --- | --- |
| `id` | Unique user identifier |
| `name` | Display name |
| `email` | Unique login email |
| `passwordHash` | Secure bcrypt password hash |
| `role` | `ADMIN`, `MANAGER`, or `MEMBER` |
| `createdAt`, `updatedAt` | Audit timestamps |

A user can own many projects and can be assigned to many tasks.

### Project

Represents an owned software project workspace.

| Field | Purpose |
| --- | --- |
| `id` | Unique project identifier |
| `name` | Project name |
| `description` | Optional project context |
| `status` | `PLANNING`, `ACTIVE`, `COMPLETED`, or `ARCHIVED` |
| `ownerId` | User who owns the project |
| `createdAt`, `updatedAt` | Audit timestamps |

A project belongs to one owner and contains many tasks.

### Task

Represents an executable work item within a project.

| Field | Purpose |
| --- | --- |
| `id` | Unique task identifier |
| `title` | Task name |
| `description` | Optional implementation or blocker detail |
| `status` | `TODO`, `IN_PROGRESS`, `REVIEW`, or `DONE` |
| `priority` | `LOW`, `MEDIUM`, or `HIGH` |
| `dueDate` | Optional deadline |
| `projectId` | Related project |
| `assigneeId` | Optional related user |
| `createdAt`, `updatedAt` | Audit timestamps |

## 7. System Workflow

```mermaid
flowchart TD
    A["Visitor opens FlowPilot AI"] --> B["Sign up or log in"]
    B --> C["JWT session cookie established"]
    C --> D["Protected Dashboard"]
    D --> E["View analytics and urgent work"]
    D --> F["Create or open owned project"]
    F --> G["Create and manage Kanban tasks"]
    G --> H["Task Breakdown from feature idea"]
    G --> I["Sprint Risk Analysis"]
    G --> J["Standup Summary"]
    G --> K["Weekly Report"]
    H --> L{"Groq API configured?"}
    I --> L
    J --> L
    K --> L
    L -->|Yes| M["Validate structured AI output"]
    L -->|No or API failure| N["Deterministic fallback output"]
    M --> O["Show result in project workspace"]
    N --> O
```

### Security Workflow

1. The user authenticates and receives a signed HTTP-only session cookie.
2. Protected routes require the authenticated user.
3. Project queries filter by both project ID and the authenticated owner's ID.
4. Task and AI actions perform authorization on the server before accessing
   project data or generating results.
5. Users therefore cannot inspect or manage projects owned by other accounts.

## 8. How Fallback AI Works

The AI provider is optional. If `AI_PROVIDER="groq"` and `GROQ_API_KEY` are
configured, FlowPilot AI submits only the needed project/task data to Groq and
expects structured JSON output. Returned values are normalized and validated
before being shown.

If the API key is not provided, the provider request fails, or the returned
content does not match the required structure, the application continues
working through deterministic local fallback logic:

| Feature | Fallback Behavior |
| --- | --- |
| Task Breakdown | Produces useful implementation, validation, and testing tasks derived from the entered feature idea. |
| Sprint Risk Analysis | Scores delivery risk using overdue work, high-priority pending tasks, near deadlines, unfinished workload, and blocker keywords. |
| Standup Summary | Builds completed work, current focus, blockers, progress, and manager attention text from task status and urgency. |
| Weekly Report | Produces management-ready report sections and an overall project status from completed, active, pending, overdue, urgent, and blocked work. |

Blocker detection looks for practical signals in task content, including
`blocked`, `waiting`, `dependency`, and `issue`.

This design makes the project reliable for demonstrations: its AI workflows
remain usable without requiring a paid API account or network availability.

## 9. Demo Credentials

After loading the seed data, use:

```text
Name: Demo Manager
Email: demo@flowpilot.ai
Password: demo12345
Role: ADMIN
```

The seed creates two realistic demo projects:

- **Hospital Appointment System**
- **E-Commerce Admin Dashboard**

Each project contains 10 tasks with mixed Kanban status, deadlines,
high-priority work, overdue work, and blocker wording. This immediately
demonstrates analytics, risk analysis, standup generation, and weekly
reporting.

## 10. How to Run Locally

### Prerequisites

- Node.js
- PostgreSQL database

### Setup Steps

1. Install dependencies:

   ```bash
   npm install
   ```

2. Create `.env` from `.env.example` and provide the required values:

   ```env
   DATABASE_URL="postgresql://postgres:postgres@localhost:5432/flowpilot?schema=public"
   SESSION_SECRET="replace-with-a-random-secret-at-least-32-characters-long"
   AI_PROVIDER="groq"
   GROQ_API_KEY=""
   ```

   `GROQ_API_KEY` is optional. Leave it empty to demonstrate fallback mode.

3. Start a PostgreSQL server. When a local installation is unavailable, use
   the included development-only server command in a separate terminal:

   ```bash
   npm run db:start
   ```

   Keep this process running while using the application. Persistent local
   data is kept in the git-ignored `.flowpilot-db/` directory.

4. Apply migrations and load demo data:

   ```bash
   npm run db:setup
   ```

5. Start the development server in another terminal:

   ```bash
   npm run dev
   ```

6. Open [http://localhost:3000](http://localhost:3000) and sign in with the
   demo credentials.

## 11. Why This Project Is Useful for Software Teams

FlowPilot AI demonstrates a practical product direction rather than AI as a
standalone novelty:

- It consolidates project delivery information into a usable workflow board.
- It highlights overdue and high-priority work early.
- It converts feature concepts into actionable task suggestions.
- It helps leads identify project risk from actual board data.
- It reduces the effort required to prepare standup notes and weekly updates.
- It remains functional and demonstrable even without access to a hosted AI
  service.
- Its owner-scoped authorization protects each user's project information.

For small teams, these capabilities improve visibility, accountability, and
communication while keeping the workflow easy to understand.

## 12. Future Enhancements

The current version deliberately remains focused. Suitable future extensions
include:

- Team workspaces with project membership and role-based permissions.
- Task comments, mentions, and notifications.
- Sprint planning and sprint history.
- Task completion timestamps for more precise daily/weekly reporting.
- Report export to PDF and shareable report snapshots.
- Calendar integration and deadline reminders.
- Audit history for project and task changes.
- Additional dashboard charts and trend analysis.
- Configurable AI provider support and prompt/version tracking.
- Retrieval-based project knowledge support only when a larger document
  workflow justifies it.

## Current Scope Boundary

FlowPilot AI currently delivers authentication, owned projects, Kanban task
management, dashboard analytics, four AI-assisted workflows, and seeded demo
data. It does not currently implement teams, chat, notifications, PDF export,
vector search, or persisted AI report history.
