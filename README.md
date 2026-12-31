# FlowPilot AI

AI-assisted workflow intelligence prototype for software projects. The current version focuses on individually owned workspaces, not shared-team collaboration.

## Live Demo

Application: [https://flowpilot-ai-virid.vercel.app](https://flowpilot-ai-virid.vercel.app)

Demo login:

```text
Email: demo@flowpilot.ai
Password: demo12345
```

This repository currently contains the project foundation, authentication,
owned projects, basic task Kanban boards, AI-assisted task breakdown, sprint
risk analysis, AI standup summaries, and AI weekly reports: a Next.js App
Router application with TypeScript, Tailwind CSS, shadcn/ui, Prisma PostgreSQL,
credential signup/login, and a JWT cookie session.

## Local Setup

1. Install dependencies from the committed lockfile (local checks were run on Node.js 24.24.0 and npm 11.21.3):

   ```bash
   npm ci
   ```

2. Copy `.env.example` to `.env`. Update `DATABASE_URL` for your PostgreSQL
   instance and set `SESSION_SECRET` to a random value of at least 32
   characters.

   To enable Groq generation, optionally add:

   ```env
   AI_PROVIDER="groq"
   GROQ_API_KEY="your-groq-api-key"
   ```

3. Start PostgreSQL. If PostgreSQL is not already installed locally, this
   project includes a development-only local server command (requires permission
   to initialize a local database and bind sockets):

   ```bash
   npm run db:start
   ```

   Leave that terminal running while using the app. Its database files are
   stored locally in `.flowpilot-db/` and are ignored by git.

4. On a **new local development database**, apply migrations and load the interview demo data:

   ```bash
   npm run db:setup
   ```

   To load only the seed later, use `npm run db:seed`.

5. Start the development server in another terminal:

   ```bash
   npm run dev
   ```

6. Open [http://localhost:3000](http://localhost:3000).

## Deploying With Vercel And Neon

This project can be deployed on Vercel while using Neon as its hosted
PostgreSQL database.

1. Create or select a Neon PostgreSQL database.
2. In Vercel, import the GitHub repository and add these environment variables:

   ```env
   DATABASE_URL="your-neon-connection-string-with-sslmode=verify-full"
   SESSION_SECRET="a-random-production-secret-at-least-32-characters-long"
   AI_PROVIDER="groq"
   GROQ_API_KEY="your-rotated-groq-api-key"
   ```

3. Apply migrations to the hosted database from a trusted local terminal:

   ```bash
   npx prisma migrate deploy
   ```

4. For an isolated interview demo deployment only, load the sample projects once. Do not seed a production database: the seed uses public demo credentials and refreshes the demo projects.

   ```bash
   npm run db:seed
   ```

Keep `.env` out of GitHub. If a database password or AI key is ever shared,
rotate it before deploying publicly.

## Available Routes

- `/` - FlowPilot AI landing page
- `/auth/signup` - create an account
- `/auth/login` - sign in
- `/dashboard` - protected owner-scoped workflow analytics
- `/projects` - protected project creation and listing
- `/projects/[projectId]` - protected task board for an owned project

## Authentication

- The `User` model stores name, unique email, bcrypt password hash, role, and
  timestamps.
- The first account receives the `ADMIN` role. Later accounts receive the
  `MEMBER` role; `MANAGER` remains available for a future role-management
  feature.
- Successful signup or login sets an HTTP-only signed session cookie.
- `/dashboard` verifies the session and redirects visitors to `/auth/login`
  when they are not signed in.

## Dashboard

- Displays project and task totals only from projects owned by the signed-in
  user.
- Summarizes Todo, In Progress, Review, and Done work.
- Shows the five most recently created tasks and pending high-priority tasks.
- Clearly highlights high-priority tasks whose due date has passed.

## Projects

- Each project belongs to its creating user.
- New projects start in the `ACTIVE` status.
- The projects page shows only the current user's project cards.

## Tasks

- Each task belongs to an owned project and starts in the `TODO` column.
- Task cards display priority, optional due date, and optional assignee.
- Tasks can be moved through Todo, In Progress, Review, and Done with the
  status selector.
- Assignment currently supports assigning a task to yourself or leaving it
  unassigned. Team assignment is not implemented yet.

## Demo Seed Data

Run `npm run db:seed` after migrations to create a ready-to-present account:

```text
Email: demo@flowpilot.ai
Password: demo12345
Role: ADMIN
```

The seed creates **Hospital Appointment System** and **E-Commerce Admin
Dashboard**, with 10 tasks each. Their task boards intentionally contain
completed work, active work, reviews, overdue items, high-priority work, and
blocker-keyword descriptions. This makes it possible to demonstrate the
dashboard analytics, Kanban workflow, AI Sprint Risk Analysis, and AI Standup
Summary, and AI Weekly Report immediately after signing in.

Running the seed again updates the demo credentials and refreshes these two
sample projects under the demo account. Other users' projects are not changed.

## AI Task Breakdown

- Open an owned project board and describe a feature in **AI Task Breakdown**.
- With `AI_PROVIDER="groq"` and a valid `GROQ_API_KEY`, the server requests
  suggested implementation tasks from Groq.
- Without a key, or if the Groq request fails, the application returns useful
  built-in demo tasks based on the feature description.
- Suggestions are not saved automatically. Select **Add to board** to insert a
  suggestion as a `TODO` task.
- Groq offers a free-start option subject to its current usage limits; check
  Groq's pricing and limits pages before relying on it for larger usage.

## AI Sprint Risk Analysis

- On an owned project board, select **Analyze project risk** to review current
  task delivery signals.
- With Groq enabled, only the current project's selected task fields are sent
  for JSON-formatted analysis.
- Without a key, or if Groq fails, deterministic analysis checks overdue tasks,
  pending high priorities, upcoming due dates, unfinished workload, and
  blocker words such as `blocked`, `waiting`, `dependency`, and `issue`.
- Analysis is shown on demand and is not stored in the database.

## AI Standup Summary

- On an owned project board, select **Generate standup** to summarize the
  current board state.
- `DONE` tasks are used as recorded completed work; `IN_PROGRESS` and `REVIEW`
  tasks provide today focus and review follow-up.
- Overdue or pending high-priority tasks are flagged for manager attention,
  and descriptions mentioning `blocked`, `waiting`, `dependency`, or `issue`
  are identified as potential blockers.
- With Groq enabled, the server requests a JSON-formatted summary. Without a
  key, or if Groq fails, deterministic board-based summary text is returned.
- Summaries are generated on demand and are not saved to the database.

## AI Weekly Report

- On an owned project board, select **Generate weekly report** to produce a
  professional update from current task progress and risks.
- The report includes an executive summary, completed work, in-progress work,
  pending work, risks and blockers, a next-week plan, and an overall
  `ON_TRACK`, `AT_RISK`, or `CRITICAL` status.
- With Groq enabled, the server requests JSON-formatted report content.
  Without a key, or when the request fails, deterministic report text is built
  from task status, priority, due dates, and blocker keywords.
- Reports are generated on demand and are not saved to the database.
- PDF/download export, project chat, notifications, teams, and vector search
  are not implemented.

## Automated checks (no API credentials or database required)

```bash
npm ci
npm test
npm run lint
npx tsc --noEmit
```

The seven regression tests in [`tests/ai.test.ts`](tests/ai.test.ts) cover deterministic task breakdown, sprint risk, standup and weekly-report fallbacks, empty projects, valid mocked provider responses, and fallback on malformed provider JSON or HTTP failure. Network requests are replaced by in-process mocks; the tests do not call Groq, rely on a token, or touch a database. All seven passed locally on Node.js 24.24.0, along with ESLint and the TypeScript check. This is not a full browser/authentication or live-provider test suite.

## Manual Test

1. Run `npm run db:seed`, sign in using `demo@flowpilot.ai` and `demo12345`,
   and confirm the two seeded projects are visible.
2. Visit `/dashboard` in a private window and confirm it redirects to
   `/auth/login`.
3. Open `/auth/signup`, enter a name, email, and a password with at least eight
   characters, then submit.
4. Confirm you arrive at `/dashboard` and see the account name, email, and
   `ADMIN` role only when this is the first stored account; after running
   the seed, newly created accounts should be `MEMBER`.
5. Select **View projects**, create a project with a name and optional
   description, and confirm it appears in the list with `ACTIVE` status.
6. Open the project card and add a task with a priority, optional due date,
   and optional self-assignment.
7. Confirm the task appears under **Todo**, then use **Move task** to move it
   to another Kanban column.
8. In **AI Task Breakdown**, describe a feature and select **Generate tasks**.
   Without `GROQ_API_KEY`, confirm fallback suggestions still appear.
9. Select **Add to board** on a suggestion and confirm it appears in **Todo**.
10. Optional live-provider check: add your own `GROQ_API_KEY`, restart the
    development server, and generate suggestions again to test Groq mode. This
    can use your API quota and sends selected feature/task data to the provider.
    Skip it for the offline demo and use only synthetic or approved data.
11. Open either seeded project and select **Analyze project risk**; confirm its
    overdue, high-priority, and blocker tasks produce useful risks and actions.
12. Select **Generate standup** on a seeded project; confirm the completed,
    in-progress, review, blocker, and manager-attention sections are populated.
13. Select **Generate weekly report** on a seeded project; confirm it displays
    an overall status plus progress, risk, and next-week report sections.
14. Remove `GROQ_API_KEY`, restart the app, and repeat steps 11-13 to confirm
    deterministic fallback mode still uses the seeded task data.
15. Create a high-priority task with a past due date, then return to
   `/dashboard` and confirm the totals and urgent overdue marker update.
16. Confirm the recent tasks section lists the newest task with its project,
   status, priority, and due date.
17. Try creating a task without a title and confirm creation is blocked.
18. Select **Log out** from the dashboard and confirm you return to login.
19. Sign in with another account and confirm the first owner's projects and
    task analytics are not displayed.
20. Attempt to sign up again with the same email and confirm the duplicate email
   message appears.
