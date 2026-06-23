# Design Document — Supabase Integration

## Overview

This document describes the technical design for replacing ProjectFlow's mock/localStorage data layer with a real [Supabase](https://supabase.com) backend. The integration covers:

- **Supabase Auth** for identity (sign up, sign in, session persistence, profile updates, password changes)
- **PostgreSQL schema** (profiles, projects, tasks, activities) with Row Level Security
- **Service layer** (`authService`, `projectService`, `taskService`, `activityService`) that wraps all Supabase SDK calls
- **Refactored `AppContext`** with real async operations, granular loading flags, and error propagation
- **Component wiring** for Login, Register, ProfileSettings, and App

### Key Design Goals

1. **Zero localStorage for user data** — Supabase is the single source of truth; only `pf_darkmode` stays in localStorage.
2. **Thin service layer** — each service module is a pure collection of async functions; no React state lives there.
3. **Optimistic local state** — after a successful write, local state is updated immediately (prepend/replace/filter) to avoid a full refetch on every mutation.
4. **Granular loading flags** — `authLoading`, `projectsLoading`, `tasksLoading`, `projectMutating` allow fine-grained UI feedback.
5. **Centralised error handling** — a single `error` string in AppContext; cleared at the start of each new operation.

---

## Architecture

### High-Level Component → Service → Supabase Diagram

```mermaid
graph TD
    subgraph React UI
        App["App.jsx\n(full-screen loading gate)"]
        Login["Login.jsx"]
        Register["Register.jsx"]
        ProfileSettings["ProfileSettings.jsx"]
        ProjectList["ProjectList.jsx"]
        ProjectModal["ProjectModal.jsx"]
        TaskList["TaskList.jsx / TaskKanban.jsx"]
        TaskModal["TaskModal.jsx"]
        Analytics["Analytics.jsx\n(activities)"]
    end

    subgraph AppContext["AppContext.jsx (state + actions)"]
        State["state:\nuser, projects, tasks, activities\nauthLoading, projectsLoading\ntasksLoading, projectMutating\nprofileLoading, passwordLoading\nerror, darkMode\nactiveTab, selectedProjectId"]
        Actions["actions:\nlogin, register, logout\nupdateProfile, changePassword\ncreateProject, editProject, deleteProject\ncreateTask, editTask, moveTask, deleteTask"]
    end

    subgraph Services
        AuthSvc["authService.js"]
        ProjSvc["projectService.js"]
        TaskSvc["taskService.js"]
        ActSvc["activityService.js"]
    end

    subgraph Lib
        Client["supabaseClient.js\n(singleton)"]
    end

    subgraph Supabase
        SupaAuth["Supabase Auth\n(auth.users)"]
        DB["PostgreSQL\nprofiles · projects\ntasks · activities"]
    end

    App --> AppContext
    Login --> AppContext
    Register --> AppContext
    ProfileSettings --> AppContext
    ProjectList --> AppContext
    ProjectModal --> AppContext
    TaskList --> AppContext
    TaskModal --> AppContext
    Analytics --> AppContext

    AppContext --> AuthSvc
    AppContext --> ProjSvc
    AppContext --> TaskSvc
    AppContext --> ActSvc

    AuthSvc --> Client
    ProjSvc --> Client
    TaskSvc --> Client
    ActSvc --> Client

    Client --> SupaAuth
    Client --> DB
```

### Layering Rules

| Layer | Responsibility | May import |
|---|---|---|
| Components | Render UI, read AppContext, call action functions | AppContext only |
| AppContext | Orchestrate async calls, own all React state, expose actions | Service modules |
| Service modules | Wrap Supabase SDK calls, return `{ data, error }` | supabaseClient only |
| supabaseClient | Create and export the singleton Supabase client | `@supabase/supabase-js` |

---

## Components and Interfaces

### `src/lib/supabaseClient.js`

```js
// Reads VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY from import.meta.env
// Throws a descriptive error if either is missing
// Exports: supabase (SupabaseClient singleton)
import { createClient } from '@supabase/supabase-js'

const url  = import.meta.env.VITE_SUPABASE_URL
const key  = import.meta.env.VITE_SUPABASE_ANON_KEY

if (!url || !key) {
  throw new Error(
    'Supabase environment variables are missing. ' +
    'Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in your .env file.'
  )
}

export const supabase = createClient(url, key)
```

---

### `src/services/authService.js`

All functions return `{ data, error }` mirroring the Supabase SDK convention. `error` is `null` on success; `data` is `null` on failure.

| Function | Params | Returns | Notes |
|---|---|---|---|
| `signUp(email, password, name)` | strings | `{ data: { user, session }, error }` | Calls `auth.signUp`; on success upserts `profiles.name` |
| `signIn(email, password)` | strings | `{ data: { user, session }, error }` | Calls `auth.signInWithPassword` |
| `signOut()` | — | `{ error }` | Calls `auth.signOut` |
| `getSession()` | — | `{ data: { session }, error }` | Calls `auth.getSession` |
| `onAuthStateChange(callback)` | function | unsubscribe fn | Wraps `auth.onAuthStateChange` |
| `updateProfile(userId, name, email)` | strings | `{ data, error }` | Updates `profiles` row + calls `auth.updateUser` for email |
| `changePassword(newPassword)` | string | `{ data, error }` | Calls `auth.updateUser({ password })` |
| `fetchProfile(userId)` | string | `{ data: Profile, error }` | Single SELECT on `profiles` by `id` |

```js
// Signature reference
export async function signUp(email, password, name) { … }
export async function signIn(email, password) { … }
export async function signOut() { … }
export async function getSession() { … }
export function onAuthStateChange(callback) { … }          // returns { data: { subscription } }
export async function updateProfile(userId, name, email) { … }
export async function changePassword(newPassword) { … }
export async function fetchProfile(userId) { … }
```

---

### `src/services/projectService.js`

| Function | Params | Returns | Notes |
|---|---|---|---|
| `fetchProjects(userId)` | string | `{ data: Project[], error }` | SELECT WHERE user_id = userId ORDER BY created_at DESC |
| `createProject(userId, projectData)` | string, object | `{ data: Project, error }` | INSERT, returns inserted row via `select()` |
| `updateProject(projectId, projectData)` | string, object | `{ data: Project, error }` | UPDATE WHERE id = projectId |
| `deleteProject(projectId)` | string | `{ error }` | DELETE WHERE id = projectId; cascade handled by DB |

```js
export async function fetchProjects(userId) { … }
export async function createProject(userId, projectData) { … }
export async function updateProject(projectId, projectData) { … }
export async function deleteProject(projectId) { … }
```

---

### `src/services/taskService.js`

| Function | Params | Returns | Notes |
|---|---|---|---|
| `fetchTasks(projectIds)` | string[] | `{ data: Task[], error }` | SELECT WHERE project_id IN (projectIds) ORDER BY created_at DESC |
| `createTask(taskData)` | object | `{ data: Task, error }` | INSERT, returns inserted row |
| `updateTask(taskId, taskData)` | string, object | `{ data: Task, error }` | UPDATE WHERE id = taskId |
| `moveTask(taskId, newStatus)` | string, string | `{ data: Task, error }` | UPDATE status only |
| `deleteTask(taskId)` | string | `{ error }` | DELETE WHERE id = taskId |

```js
export async function fetchTasks(projectIds) { … }
export async function createTask(taskData) { … }
export async function updateTask(taskId, taskData) { … }
export async function moveTask(taskId, newStatus) { … }
export async function deleteTask(taskId) { … }
```

---

### `src/services/activityService.js`

| Function | Params | Returns | Notes |
|---|---|---|---|
| `fetchActivities(userId)` | string | `{ data: Activity[], error }` | SELECT WHERE user_id = userId ORDER BY created_at DESC LIMIT 20 |
| `insertActivity(userId, message, type)` | strings | `{ data: Activity, error }` | INSERT, returns inserted row |

```js
export async function fetchActivities(userId) { … }
export async function insertActivity(userId, message, type) { … }
```

---

### AppContext State Shape

```js
{
  // Auth
  user: {
    id: string,          // Supabase auth.user.id (UUID)
    name: string,        // from profiles table
    email: string,       // from profiles table
  } | null,

  // Data
  projects: Project[],
  tasks: Task[],
  activities: Activity[],

  // Loading flags
  authLoading: boolean,       // true during initial session check and auth ops
  projectsLoading: boolean,   // true while fetching projects after sign-in
  tasksLoading: boolean,      // true while fetching tasks after sign-in
  projectMutating: boolean,   // true during project create/edit/delete
  profileLoading: boolean,    // true during profile update
  passwordLoading: boolean,   // true during password change

  // Error
  error: string | null,       // human-readable message; null when no error

  // UI
  darkMode: boolean,          // persisted in localStorage (pf_darkmode only)
  searchQuery: string,
  activeTab: 'dashboard' | 'projects' | 'tasks' | 'settings',
  selectedProjectId: string | null,

  // Actions (functions)
  setDarkMode, setSearchQuery, setActiveTab, setSelectedProjectId,
  login, register, logout,
  updateProfile, changePassword,
  createProject, editProject, deleteProject,
  createTask, editTask, moveTask, deleteTask,
}
```

---

## Data Models

### `profiles`

| Column | Type | Constraints |
|---|---|---|
| `id` | uuid | PK, references `auth.users(id)` ON DELETE CASCADE |
| `name` | text | NOT NULL |
| `email` | text | NOT NULL, UNIQUE |
| `created_at` | timestamptz | DEFAULT `now()` |

### `projects`

| Column | Type | Constraints |
|---|---|---|
| `id` | uuid | PK, DEFAULT `gen_random_uuid()` |
| `user_id` | uuid | NOT NULL, references `profiles(id)` ON DELETE CASCADE |
| `name` | text | NOT NULL |
| `description` | text | |
| `status` | text | NOT NULL, DEFAULT `'Not Started'` |
| `start_date` | date | |
| `end_date` | date | |
| `created_at` | timestamptz | DEFAULT `now()` |

### `tasks`

| Column | Type | Constraints |
|---|---|---|
| `id` | uuid | PK, DEFAULT `gen_random_uuid()` |
| `project_id` | uuid | NOT NULL, references `projects(id)` ON DELETE CASCADE |
| `name` | text | NOT NULL |
| `description` | text | |
| `priority` | text | NOT NULL, DEFAULT `'Medium'` |
| `status` | text | NOT NULL, DEFAULT `'Pending'` |
| `due_date` | date | |
| `created_at` | timestamptz | DEFAULT `now()` |

### `activities`

| Column | Type | Constraints |
|---|---|---|
| `id` | uuid | PK, DEFAULT `gen_random_uuid()` |
| `user_id` | uuid | NOT NULL, references `profiles(id)` ON DELETE CASCADE |
| `message` | text | NOT NULL |
| `type` | text | NOT NULL |
| `created_at` | timestamptz | DEFAULT `now()` |

### RLS Policy Summary

Each table has the same policy pattern: `auth.uid() = <owner_column>`.

| Table | Owner column | Policies |
|---|---|---|
| `profiles` | `id` | SELECT, UPDATE own row |
| `projects` | `user_id` | SELECT, INSERT, UPDATE, DELETE own rows |
| `tasks` | via JOIN to `projects.user_id` | SELECT, INSERT, UPDATE, DELETE (policy joins tasks → projects to check `user_id`) |
| `activities` | `user_id` | SELECT, INSERT own rows |

The `handle_new_user` trigger fires `AFTER INSERT ON auth.users` and inserts a row into `profiles` with the new user's `id` and `email` (name initially set from `raw_user_meta_data` if provided, else `''`).

### TypeScript-style Type Reference

```ts
interface Profile {
  id: string
  name: string
  email: string
  created_at: string
}

interface Project {
  id: string
  user_id: string
  name: string
  description: string | null
  status: 'Not Started' | 'In Progress' | 'Completed'
  start_date: string | null   // ISO date
  end_date: string | null
  created_at: string
}

interface Task {
  id: string
  project_id: string
  name: string
  description: string | null
  priority: 'Low' | 'Medium' | 'High'
  status: 'Pending' | 'In Progress' | 'Completed'
  due_date: string | null
  created_at: string
}

interface Activity {
  id: string
  user_id: string
  message: string
  type: 'project' | 'task' | 'status' | 'user'
  created_at: string
}
```

---

## Data Flows

### Sign In

```
Login.jsx
  → calls login(email, password) on AppContext
AppContext
  → sets authLoading = true, clears error
  → authService.signIn(email, password)
    → supabase.auth.signInWithPassword({ email, password })
    ← { data: { user, session }, error }
  → on error: sets error message, authLoading = false, returns
  → on success:
    → authService.fetchProfile(user.id)
    → sets user state { id, name, email }
    → projectService.fetchProjects(user.id) [sets projectsLoading = true]
    → taskService.fetchTasks(projectIds)    [sets tasksLoading = true]
    → activityService.fetchActivities(user.id)
    → sets projects, tasks, activities state
    → sets authLoading = false, projectsLoading = false, tasksLoading = false
Login.jsx
  ← receives updated user state, renders main app
```

### Sign Up

```
Register.jsx
  → calls register(name, email, password) on AppContext
AppContext
  → sets authLoading = true, clears error
  → authService.signUp(email, password, name)
    → supabase.auth.signUp({ email, password })
    → on success: upserts profiles.name for new user
    ← { data: { user }, error }
  → on error: sets error message, authLoading = false
  → on success: same data-loading flow as Sign In
```

### Session Restoration (Mount)

```
AppContext mounts
  → sets authLoading = true
  → authService.getSession()
    ← { data: { session }, error }
  → if session exists: load user profile + data (same flow as Sign In)
  → sets authLoading = false
  → subscribes to onAuthStateChange
    → SIGNED_OUT event: clears user, projects, tasks, activities
    → TOKEN_REFRESHED: no action needed (SDK handles internally)
App.jsx
  → while authLoading = true: renders full-screen loading spinner
  → once authLoading = false: renders Login or MainApp depending on user
```

### Create Project

```
ProjectModal.jsx
  → calls createProject(projectData) on AppContext
AppContext
  → sets projectMutating = true, clears error
  → projectService.createProject(user.id, projectData)
    ← { data: newProject, error }
  → on error: sets error, projectMutating = false
  → on success:
    → setProjects(prev => [newProject, ...prev])   // optimistic prepend
    → activityService.insertActivity(user.id, 'Project "X" was created', 'project')
    → setActivities(prev => [newActivity, ...prev])
    → projectMutating = false
```

### Move Task (Kanban drag / status change)

```
TaskKanban.jsx
  → calls moveTask(taskId, newStatus) on AppContext
AppContext
  → captures previousStatus for rollback
  → optimistically updates local tasks state immediately
  → taskService.moveTask(taskId, newStatus)
    ← { error }
  → on error:
    → reverts local tasks state to previousStatus
    → sets error message
  → on success:
    → activityService.insertActivity(user.id, 'Task "X" moved to Y', 'status')
    → prepends new activity to local activities state
```

---

## Key Implementation Decisions

### 1. Optimistic Updates vs. Refetch

**Decision**: Use optimistic local state updates after every successful mutation (prepend for creates, replace for updates, filter for deletes), rather than refetching the full list.

**Rationale**: Eliminates unnecessary round-trips and gives instant UI feedback. Since RLS guarantees that only the authenticated user's rows are returned, a full refetch would produce the same result. Rollback on error (demonstrated in `moveTask`) keeps data consistent.

### 2. Error Handling Strategy

**Decision**: Each service function returns `{ data, error }`. AppContext destructures the error, stores it as a human-readable string in the `error` state field, and returns early. Components read `error` from context and display it inline.

**Rationale**: Mirrors the Supabase SDK convention so errors always flow through a consistent path. A single `error` field (rather than per-operation error fields) keeps the state shape simple; clearing it at the start of each new operation prevents stale messages.

### 3. Activity Logging Pattern

**Decision**: `activityService.insertActivity` is called by AppContext immediately after a successful data mutation — never inside the service modules themselves.

**Rationale**: Service modules remain single-responsibility (one concern per module). AppContext is the orchestrator that knows both the data result and the user context needed to compose the activity message. Fire-and-forget semantics are acceptable for activity logging: if `insertActivity` fails, it should not roll back the primary mutation.

### 4. Supabase Client as Singleton

**Decision**: `supabaseClient.js` exports a single pre-constructed `SupabaseClient`. All service modules import from this file.

**Rationale**: Prevents multiple GoTrue auth instances (which cause session conflicts), conserves WebSocket connections, and ensures a single source of truth for env variable validation.

### 5. Tasks Fetch Strategy

**Decision**: After sign-in, fetch all tasks whose `project_id` is IN the user's project IDs in a single query — not per-project.

**Rationale**: Avoids N+1 requests. Because RLS is enforced by the tasks policy joining through `projects`, this is safe. The full task list is needed immediately by the global tasks tab.

### 6. `handle_new_user` Trigger for Profile Creation

**Decision**: A PostgreSQL trigger automatically creates the `profiles` row when a new `auth.users` row is inserted.

**Rationale**: Prevents race conditions where the app tries to read a profile before `signUp`'s service call completes. The trigger fires synchronously in the same transaction, so the profile row always exists when `signUp` returns.

### 7. Loading Flag Granularity

**Decision**: Separate flags for auth (`authLoading`), data fetching (`projectsLoading`, `tasksLoading`), project mutations (`projectMutating`), profile update (`profileLoading`), and password change (`passwordLoading`).

**Rationale**: Allows targeted UI feedback — e.g., disabling only the "Update Profile" button without blocking the entire settings page, while still gating the whole app on `authLoading`.

---

## Error Handling

| Scenario | Behaviour |
|---|---|
| Missing env vars | `supabaseClient.js` throws at module load time before React renders |
| Auth error (wrong password, email in use) | Service returns `{ error }`, AppContext sets `error` state, component displays inline message |
| Data fetch failure (network, RLS) | `projects` / `tasks` / `activities` left as `[]`, `error` set in context |
| Mutation failure (insert/update/delete) | Optimistic update is NOT applied (or rolled back for `moveTask`), `error` set in context |
| Activity insert failure | Logged to console only; primary mutation is not rolled back |
| Session expiry / token refresh | `onAuthStateChange` handles token refresh transparently via SDK; `SIGNED_OUT` event triggers logout flow |
| Profile trigger failure | Supabase will return an error from `signUp`; AppContext sets the error state |

---

## Testing Strategy

### Unit Tests (Vitest + React Testing Library)

Focus on specific examples, edge cases, and pure logic:

- `supabaseClient.js` — throws when env vars are missing (example test with mocked `import.meta.env`)
- `authService.signUp` — propagates Supabase SDK error objects correctly
- `AppContext` — `login` clears error before calling the service; `moveTask` reverts on failure
- `AppContext` — `logout` clears `projects`, `tasks`, `activities`, resets `activeTab` and `selectedProjectId`
- `Login.jsx` — displays error from context when `authLoading` is false and `error` is non-null
- `App.jsx` — renders loading spinner when `authLoading` is true

### Property-Based Tests (Vitest + fast-check)

See Correctness Properties section below. Each property is implemented as a single `fc.assert(fc.property(...))` test with a minimum of 100 iterations. Tests reference the design property by comment tag:

```js
// Feature: supabase-integration, Property 1: <property text>
```

### Integration Tests

- Sign-up → sign-in round trip against a local Supabase instance (Docker)
- RLS verification: authenticated user A cannot read user B's projects
- Cascade delete: deleting a project removes all its tasks from the DB

### Not Tested with PBT

The following areas are **not** suitable for property-based testing and are covered by integration or example tests only:

- Supabase RLS policy behaviour (external service, not our code)
- UI rendering and layout
- `handle_new_user` trigger (DB-level infrastructure)
- Activity insert failures (fire-and-forget; no meaningful property)


---

## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system — essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

The properties below were derived from the acceptance criteria via prework analysis. After reflection, redundant criteria (error propagation, prepend, fetch-stores-result, replace-in-state, remove-from-state, activity message format, fetch-failure-empty) were each consolidated into a single general property rather than one property per requirement.

Property-based tests use [fast-check](https://fast-check.io/) with a minimum of 100 iterations each. Tests are tagged with:
```
// Feature: supabase-integration, Property N: <property text>
```

---

### Property 1: Error propagation preserves the Supabase message

*For any* non-empty error message string returned by a mocked Supabase SDK call, the corresponding AppContext action SHALL surface that string (or a non-empty human-readable mapping of it) in the `error` state field, and `error` SHALL be non-null.

**Validates: Requirements 3.3, 4.3, 7.4, 8.3, 10.4, 12.5, 19.2**

---

### Property 2: Sign-out clears all user data from state

*For any* pre-existing state containing a non-null user, a non-empty projects array, a non-empty tasks array, and a non-empty activities array — after the `logout` action completes (or `onAuthStateChange` emits `SIGNED_OUT`), `user` SHALL be `null`, `projects` SHALL be `[]`, `tasks` SHALL be `[]`, and `activities` SHALL be `[]`.

**Validates: Requirements 5.4, 6.2**

---

### Property 3: Sign-in/session-restore correctly maps profile to user state

*For any* valid profile object `{ id, name, email }` returned by a mocked `fetchProfile` call, after a successful sign-in or session restore the AppContext `user` state SHALL have `id`, `name`, and `email` equal to those profile fields.

**Validates: Requirements 4.2, 5.2**

---

### Property 4: Create operations prepend the new item to the corresponding list

*For any* existing list of items (projects, tasks, or activities) and any new item returned by a mocked insert, after the corresponding create action completes successfully the new item SHALL be at index 0 of the list and all previously existing items SHALL still be present in their original relative order.

**Validates: Requirements 10.2, 14.2, 18.4**

---

### Property 5: Activity messages follow the correct format for each operation type

*For any* project name, task name, or status string that is the subject of a CRUD action, the activity message inserted by `activityService.insertActivity` SHALL match the expected template for that operation:
- Project create: `'Project "<name>" was created'`
- Project edit: `'Project "<name>" details updated'`
- Project delete: `'Project "<name>" was deleted'`
- Task create: `'Task "<name>" added to project "<projectName>"'`
- Task edit: `'Task "<name>" details updated'`
- Task delete: `'Task "<name>" was deleted'`
- Task move: `'Task "<name>" moved to <newStatus>'`

**Validates: Requirements 10.3, 11.3, 12.4, 14.3, 15.3, 16.3, 17.3**

---

### Property 6: Fetch results are stored completely and unmodified in state

*For any* array of well-formed objects (projects, tasks, or activities) returned by a mocked Supabase query, after the corresponding fetch completes the AppContext state array SHALL contain exactly those objects with no additions, deletions, or mutations.

**Validates: Requirements 9.2, 13.2, 18.2**

---

### Property 7: Fetch failures leave the collection as an empty array

*For any* Supabase error returned by a mocked fetch, after the corresponding fetch action completes the AppContext state array for that collection (projects, tasks, or activities) SHALL be `[]` and `error` SHALL be a non-null, non-empty string.

**Validates: Requirements 9.3, 13.3, 18.5**

---

### Property 8: Update operations replace the correct item in the list

*For any* list of items and any updated item whose `id` exists in the list, after a successful edit action the list SHALL:
1. Have the same length as before
2. Contain the updated item at the position where the original item was
3. Not contain any item with the old field values

**Validates: Requirements 11.2, 15.2**

---

### Property 9: Delete operations remove the correct item (and cascade to related items)

*For any* projects array, tasks array, and a `projectId` that exists in the projects array — after a successful `deleteProject` action, (a) no project with that `id` SHALL remain in `projects`, and (b) no task with `projectId` equal to that `id` SHALL remain in `tasks`.

*For any* tasks array and a `taskId` that exists in the array — after a successful `deleteTask` action, no task with that `id` SHALL remain in `tasks`.

**Validates: Requirements 12.2, 17.2**

---

### Property 10: moveTask reverts to the original status on failure

*For any* tasks array, any `taskId` present in that array, and any `newStatus` string — if the mocked Supabase `UPDATE` for `moveTask` returns an error, the task's `status` in AppContext state SHALL be identical to its `status` before `moveTask` was called.

**Validates: Requirements 16.4**

