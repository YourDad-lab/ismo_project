# ProjectFlow

A professional, full-stack project & task management application built with React, Node.js, Supabase, and Prisma.

---

## Overview

ProjectFlow lets you create and manage projects and tasks, track real-time progress through visual analytics, and manage your profile — all in a clean, dark-mode-compatible interface.

---

## Tech Stack

| Layer | Technology |
|---|---|
| **Frontend** | React 18, Vite, Tailwind CSS |
| **Backend** | Node.js, Express |
| **Database** | PostgreSQL (via Supabase) |
| **ORM** | Prisma |
| **Auth** | Supabase Auth (email/password, no email confirmation) |
| **Icons** | Lucide React |
| **Fonts** | Inter, Outfit (Google Fonts) |
| **Charts** | Custom SVG charts (no external library) |

---

## Features

### Authentication
- Sign Up / Login / Logout with Supabase Auth
- Email confirmation disabled for seamless sign-up
- Autofill-resistant forms (`autoComplete` hardened on all inputs)
- Friendly, human-readable error messages (rate limits, duplicate accounts, etc.)

### Dashboard
- **Stats Cards** — live counts of projects, tasks, completed tasks, pending tasks, in-progress projects; real dynamic trend labels (completion rate, overdue count)
- **Projects Overview** — donut chart showing project status breakdown (Not Started / In Progress / Completed)
- **This Week's Activity** — real-time bar chart of tasks created per day of the current Mon–Sun week; today's bar is highlighted with a glow + "TODAY" label; future days are dimmed
- **6-Month Task Trend** — dual-line chart (tasks added vs. completed) computed from real `created_at` timestamps over the last 6 months with interactive crosshair tooltips
- **Recent Projects** — quick-glance table of your latest projects with formatted dates
- **Upcoming Tasks** — sorted by due date, showing priority badges and project names
- **Recent Activity Feed** — live activity log with relative timestamps ("5m ago", "2h ago")

### Projects
- Create, edit, delete projects
- Status filter (All / Not Started / In Progress / Completed)
- Sort by name, due date, or task count
- Progress bar per project (completed tasks ratio)
- Custom delete confirmation modal (no native browser `confirm()`)
- Search your tasks and projects (scoped to your own data)

### Tasks
- Create and manage tasks within projects
- Priority levels (High / Medium / Low)
- Status tracking (Pending / In Progress / Completed)
- Due date management

### Settings
- Update display name and email address
- Change password
- All fields are autofill-safe

### UI/UX
- Full dark mode support (persisted preference)
- Initials-based avatar (gradient, no external image dependency)
- Notification bell with activity feed and relative timestamps
- Profile dropdown in top navbar (Settings / Sign Out)
- Smooth micro-animations (`fade-in`, `slide-up`)
- Responsive layout (sidebar + content area)

---

## Project Structure

```
ismo_project/
├── src/
│   ├── components/
│   │   ├── Auth/           # Login, Register
│   │   ├── Dashboard/      # Sidebar, TopNavbar, StatsCards, Analytics
│   │   ├── Projects/       # ProjectList, ProjectDetail, ProjectModal
│   │   ├── Tasks/          # TaskList, TaskModal, TaskDetail
│   │   ├── Settings/       # Settings, ProfileSettings
│   │   └── UI/             # SVGCharts (Donut, DualLine, Bar, Sparkline)
│   ├── context/
│   │   └── AppContext.jsx  # Global state: auth, projects, tasks, activities
│   └── App.jsx             # Root routing and auth gate
├── server/
│   ├── server.js           # Express API (profile, projects, tasks, activities)
│   ├── prisma/
│   │   └── schema.prisma   # DB schema (User, Project, Task, Activity)
│   └── .env                # Supabase URL, keys, DATABASE_URL
└── README.md
```

---

## Getting Started

### Prerequisites
- Node.js 18+
- A [Supabase](https://supabase.com) project with email confirmation **disabled**
  - Dashboard → Authentication → Providers → Email → turn off "Confirm email"

### Environment Setup

#### 1. Frontend Configuration
Create a `.env` file in the root directory:
```env
VITE_SUPABASE_URL=https://your-project-ref.supabase.co
VITE_SUPABASE_ANON_KEY=your-supabase-anon-key
VITE_API_URL=http://localhost:5000/api
```

#### 2. Backend Configuration
Create a `.env` file in the `server` directory:
```env
PORT=5000
DATABASE_URL="postgresql://postgres.your-project-ref:YOUR_PASSWORD@aws-0-region.pooler.supabase.com:6543/postgres"
DIRECT_URL="postgresql://postgres:YOUR_PASSWORD@db.your-project-ref.supabase.co:5432/postgres"
SUPABASE_URL="https://your-project-ref.supabase.co"
SUPABASE_ANON_KEY="your-supabase-anon-key"
```

### Install & Run

```bash
# 1. Install root & frontend dependencies
npm install

# 2. Install backend dependencies
cd server
npm install

# 3. Setup and migrate database
npx prisma migrate dev

# 4. Start backend (from /server)
node server.js

# 5. Start frontend (from project root in a new terminal)
cd ..
npm run dev
```

- Frontend runs at `http://localhost:5173`
- Backend runs at `http://localhost:5000`

---

## Database Schema

The database uses PostgreSQL (hosted on Supabase) and is managed via Prisma ORM.

### Entity-Relationship Diagram (ERD)

```mermaid
erDiagram
    profiles ||--o{ projects : "owns"
    profiles ||--o{ activities : "generates"
    projects ||--o{ tasks : "contains"

    profiles {
        uuid id PK
        string name
        string email "UNIQUE"
        timestamptz created_at
    }

    projects {
        uuid id PK
        uuid user_id FK "References profiles(id)"
        string name
        string description "Nullable"
        string status "Default: 'Not Started'"
        date start_date "Nullable"
        date end_date "Nullable"
        timestamptz created_at
    }

    tasks {
        uuid id PK
        uuid project_id FK "References projects(id)"
        string name
        string description "Nullable"
        string priority "Default: 'Medium'"
        string status "Default: 'Pending'"
        date due_date "Nullable"
        timestamptz created_at
    }

    activities {
        uuid id PK
        uuid user_id FK "References profiles(id)"
        string message
        string type
        timestamptz created_at
    }
```

### Table Definitions

#### `profiles` (Model: `Profile`)
Stores user profiles synchronized with Supabase authentication.

| Prisma Field | DB Column | Type | Attributes |
|---|---|---|---|
| `id` | `id` | UUID | Primary Key |
| `name` | `name` | String | |
| `email` | `email` | String | Unique |
| `createdAt` | `created_at` | Timestamptz | Default: `now()` |

#### `projects` (Model: `Project`)
Projects owned by user profiles.

| Prisma Field | DB Column | Type | Attributes |
|---|---|---|---|
| `id` | `id` | UUID | Primary Key, Default: `gen_random_uuid()` |
| `userId` | `user_id` | UUID | Foreign Key → `profiles(id)` (On Delete: Cascade) |
| `name` | `name` | String | |
| `description` | `description` | String | Nullable |
| `status` | `status` | String | Default: `'Not Started'` |
| `startDate` | `start_date` | Date | Nullable |
| `endDate` | `end_date` | Date | Nullable |
| `createdAt` | `created_at` | Timestamptz | Default: `now()` |

#### `tasks` (Model: `Task`)
Tasks belonging to a project.

| Prisma Field | DB Column | Type | Attributes |
|---|---|---|---|
| `id` | `id` | UUID | Primary Key, Default: `gen_random_uuid()` |
| `projectId` | `project_id` | UUID | Foreign Key → `projects(id)` (On Delete: Cascade) |
| `name` | `name` | String | |
| `description` | `description` | String | Nullable |
| `priority` | `priority` | String | Default: `'Medium'` |
| `status` | `status` | String | Default: `'Pending'` |
| `dueDate` | `due_date` | Date | Nullable |
| `createdAt` | `created_at` | Timestamptz | Default: `now()` |

#### `activities` (Model: `Activity`)
Activity logs generated by user operations.

| Prisma Field | DB Column | Type | Attributes |
|---|---|---|---|
| `id` | `id` | UUID | Primary Key, Default: `gen_random_uuid()` |
| `userId` | `user_id` | UUID | Foreign Key → `profiles(id)` (On Delete: Cascade) |
| `message` | `message` | String | |
| `type` | `type` | String | |
| `createdAt` | `created_at` | Timestamptz | Default: `now()` |

---

## API Reference

All backend endpoints require a valid Supabase JWT token passed via the `Authorization` header.

### Authentication Middleware
The Express server authenticates requests by validating the JWT token against Supabase Auth:
```http
Authorization: Bearer <supabase_jwt_token>
```

### Endpoints

#### Profile Routes
- **`GET /api/profile`**
  - Fetches the current authenticated user's profile.
  - If the profile doesn't exist, it auto-creates (upserts) it using metadata from the Supabase auth session.
- **`POST /api/profile`** / **`PUT /api/profile`**
  - Creates or updates the user profile details (e.g. `name`, `email`).

#### Project Routes
- **`GET /api/projects`**
  - Retrieves all projects owned by the authenticated user, ordered by creation date descending.
- **`POST /api/projects`**
  - Creates a new project. Accepts `name`, `description`, `status`, and `startDate` / `endDate` (or snake_case variations).
- **`PUT /api/projects/:id`**
  - Updates an existing project. Checks ownership before editing.
- **`DELETE /api/projects/:id`**
  - Deletes a project and all its child tasks cascade-style. Checks ownership before deleting.

#### Task Routes
- **`GET /api/tasks`**
  - Retrieves all tasks for all projects owned by the authenticated user.
- **`POST /api/tasks`**
  - Creates a new task under a specific project (validates that the user owns the project).
- **`PUT /api/tasks/:id`**
  - Updates task details (name, description, status, priority, due date). Validates ownership.
- **`DELETE /api/tasks/:id`**
  - Deletes a task. Validates ownership.

#### Activity Routes
- **`GET /api/activities`**
  - Retrieves activity feed items for the authenticated user, sorted by newest first.
- **`POST /api/activities`**
  - Logs a new activity (e.g. "Created project 'X'").

---

## License

MIT
