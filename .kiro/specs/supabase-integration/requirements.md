# Requirements Document

## Introduction

This feature replaces the entire mock/localStorage data layer in ProjectFlow (a React 19 + Vite + Tailwind CSS project management app) with a real Supabase backend. The integration covers Supabase Auth for user identity, a PostgreSQL schema for profiles, projects, tasks, and activities, Row Level Security (RLS) so each user can only access their own data, and a refactored AppContext that issues real async Supabase queries with proper loading and error states throughout the UI.

## Glossary

- **Supabase_Client**: The singleton instance of the `@supabase/supabase-js` SDK, initialised with the project URL and anon key, used by all service modules to communicate with Supabase.
- **Auth_Service**: The module responsible for wrapping Supabase Auth operations (sign in, sign up, sign out, update user, password change).
- **Project_Service**: The module responsible for all CRUD operations against the `projects` table in Supabase.
- **Task_Service**: The module responsible for all CRUD operations against the `tasks` table in Supabase.
- **Activity_Service**: The module responsible for inserting and fetching rows from the `activities` table in Supabase.
- **AppContext**: The React context provider that exposes auth state, data collections, loading flags, error messages, and all action functions to the component tree.
- **RLS**: Row Level Security — Supabase/PostgreSQL policies that restrict database reads and writes to the row owner identified by `auth.uid()`.
- **Profile**: A row in the `profiles` table representing a registered user's display name and email, linked 1-to-1 to the Supabase Auth `auth.users` record.
- **Project**: A row in the `projects` table with a name, description, status, start/end dates, and a `user_id` foreign key.
- **Task**: A row in the `tasks` table with a name, description, priority, status, due date, and a `project_id` foreign key.
- **Activity**: A row in the `activities` table recording a human-readable event message, a type label, and the `user_id` of the actor.
- **Migration**: A SQL file executed once against the Supabase project to create all tables, indexes, foreign keys, and RLS policies.
- **Environment_Variables**: The `.env` file containing `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`, read at build time by Vite.

---

## Requirements

### Requirement 1: Supabase Client Initialisation

**User Story:** As a developer, I want a single, reusable Supabase client module, so that all service layers share one authenticated connection and credentials are never hard-coded.

#### Acceptance Criteria

1. THE `Supabase_Client` SHALL be initialised using the values of the `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` environment variables.
2. THE `Supabase_Client` SHALL be exported as a singleton from a dedicated module (e.g., `src/lib/supabaseClient.js`).
3. IF either `VITE_SUPABASE_URL` or `VITE_SUPABASE_ANON_KEY` is undefined at runtime, THEN THE `Supabase_Client` module SHALL throw an error with a descriptive message before the application renders.
4. THE project SHALL include a `.env.example` file listing `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` as required keys with placeholder values.

---

### Requirement 2: Database Schema and Migration

**User Story:** As a developer, I want a SQL migration file, so that I can apply the full database schema — tables, foreign keys, indexes, and RLS policies — to any Supabase project in one step.

#### Acceptance Criteria

1. THE `Migration` SHALL create a `profiles` table with columns: `id` (uuid, primary key, references `auth.users(id)`), `name` (text, not null), `email` (text, not null, unique), `created_at` (timestamptz, default `now()`).
2. THE `Migration` SHALL create a `projects` table with columns: `id` (uuid, primary key, default `gen_random_uuid()`), `user_id` (uuid, not null, references `profiles(id)` on delete cascade), `name` (text, not null), `description` (text), `status` (text, not null, default `'Not Started'`), `start_date` (date), `end_date` (date), `created_at` (timestamptz, default `now()`).
3. THE `Migration` SHALL create a `tasks` table with columns: `id` (uuid, primary key, default `gen_random_uuid()`), `project_id` (uuid, not null, references `projects(id)` on delete cascade), `name` (text, not null), `description` (text), `priority` (text, not null, default `'Medium'`), `status` (text, not null, default `'Pending'`), `due_date` (date), `created_at` (timestamptz, default `now()`).
4. THE `Migration` SHALL create an `activities` table with columns: `id` (uuid, primary key, default `gen_random_uuid()`), `user_id` (uuid, not null, references `profiles(id)` on delete cascade), `message` (text, not null), `type` (text, not null), `created_at` (timestamptz, default `now()`).
5. THE `Migration` SHALL enable RLS on the `profiles`, `projects`, `tasks`, and `activities` tables.
6. THE `Migration` SHALL create RLS policies so that authenticated users can only SELECT, INSERT, UPDATE, and DELETE rows where the effective owner matches `auth.uid()`.
7. THE `Migration` SHALL create a `handle_new_user` trigger function that automatically inserts a row into `profiles` when a new `auth.users` record is created.
8. THE `Migration` SHALL be stored in a file at `supabase/migrations/001_initial_schema.sql`.

---

### Requirement 3: Authentication — Sign Up

**User Story:** As a new user, I want to register with my name, email, and password, so that a verified account and profile are created for me in Supabase.

#### Acceptance Criteria

1. WHEN a user submits the registration form with a valid name, email, and password of at least 6 characters, THE `Auth_Service` SHALL call `supabase.auth.signUp` with the provided email and password.
2. WHEN `supabase.auth.signUp` succeeds, THE `Auth_Service` SHALL update the `profiles` row for the new user to store the provided display name.
3. WHEN `supabase.auth.signUp` returns an error, THE `Auth_Service` SHALL propagate a user-readable error message to `AppContext`.
4. WHILE a sign-up request is in flight, THE `AppContext` SHALL expose `authLoading` as `true` so the UI can display a loading indicator and disable the submit button.
5. IF the submitted email is already registered, THEN THE `Auth_Service` SHALL return an error message stating that the email is already in use.

---

### Requirement 4: Authentication — Sign In

**User Story:** As a registered user, I want to sign in with my email and password, so that I can access my projects and tasks.

#### Acceptance Criteria

1. WHEN a user submits the login form with a valid email and password, THE `Auth_Service` SHALL call `supabase.auth.signInWithPassword`.
2. WHEN `supabase.auth.signInWithPassword` succeeds, THE `AppContext` SHALL set the authenticated user state and load the user's profile from the `profiles` table.
3. WHEN `supabase.auth.signInWithPassword` returns an error, THE `Auth_Service` SHALL return the error message to `AppContext` for display in the login form.
4. WHILE a sign-in request is in flight, THE `AppContext` SHALL expose `authLoading` as `true`.
5. IF the email or password is incorrect, THEN THE `Auth_Service` SHALL return an error message stating that the credentials are invalid.

---

### Requirement 5: Authentication — Session Persistence and Restoration

**User Story:** As a returning user, I want my session to be automatically restored when I reload the page, so that I do not have to log in again on every visit.

#### Acceptance Criteria

1. WHEN the application mounts, THE `AppContext` SHALL call `supabase.auth.getSession()` to check for an existing session before rendering the main UI.
2. WHEN an active session is found on mount, THE `AppContext` SHALL restore the authenticated user state without requiring the user to log in again.
3. THE `AppContext` SHALL subscribe to `supabase.auth.onAuthStateChange` to react to token refresh and sign-out events emitted by the Supabase SDK.
4. WHEN `onAuthStateChange` fires a `SIGNED_OUT` event, THE `AppContext` SHALL clear the user state and redirect to the login view.
5. WHILE the initial session check is in progress, THE `AppContext` SHALL expose `authLoading` as `true` so the app can render a splash/loading screen instead of the login form.

---

### Requirement 6: Authentication — Sign Out

**User Story:** As an authenticated user, I want to sign out, so that my session is terminated and my data is no longer accessible in the browser.

#### Acceptance Criteria

1. WHEN the user triggers the logout action, THE `Auth_Service` SHALL call `supabase.auth.signOut`.
2. WHEN `supabase.auth.signOut` completes, THE `AppContext` SHALL clear all in-memory user, projects, tasks, and activities state.
3. WHEN sign-out completes, THE `AppContext` SHALL set `activeTab` to `'dashboard'` and `selectedProjectId` to `null`.

---

### Requirement 7: Authentication — Update Profile

**User Story:** As an authenticated user, I want to update my display name and email in the Profile Settings page, so that my account information stays current.

#### Acceptance Criteria

1. WHEN the user submits the profile update form with a non-empty name and valid email, THE `Auth_Service` SHALL update the `profiles` table row for the current user.
2. WHEN the email field is changed, THE `Auth_Service` SHALL also call `supabase.auth.updateUser` with the new email so the auth record stays in sync.
3. WHEN the profile update succeeds, THE `AppContext` SHALL reflect the updated name and email in the user state immediately.
4. IF the profile update fails, THEN THE `AppContext` SHALL expose the error message so the `ProfileSettings` component can display it.
5. WHILE a profile update request is in flight, THE `AppContext` SHALL expose `profileLoading` as `true`.

---

### Requirement 8: Authentication — Change Password

**User Story:** As an authenticated user, I want to change my password from the Security Settings panel, so that I can maintain account security.

#### Acceptance Criteria

1. WHEN the user submits the change-password form with a new password of at least 6 characters, THE `Auth_Service` SHALL call `supabase.auth.updateUser` with the new password.
2. WHEN the password change succeeds, THE `Auth_Service` SHALL return a success indicator to `AppContext`.
3. IF the password change fails, THEN THE `Auth_Service` SHALL return the Supabase error message to `AppContext` for display.
4. WHILE a password-change request is in flight, THE `AppContext` SHALL expose `passwordLoading` as `true`.

---

### Requirement 9: Projects — Fetch

**User Story:** As an authenticated user, I want my projects to be loaded from Supabase when I sign in, so that I always see my real persisted data.

#### Acceptance Criteria

1. WHEN the authenticated user state is set, THE `Project_Service` SHALL fetch all rows from the `projects` table where `user_id` equals the current user's id, ordered by `created_at` descending.
2. WHEN the fetch succeeds, THE `AppContext` SHALL store the result in the `projects` state.
3. IF the fetch fails, THEN THE `AppContext` SHALL expose an error message and leave `projects` as an empty array.
4. WHILE the projects fetch is in flight, THE `AppContext` SHALL expose `projectsLoading` as `true`.

---

### Requirement 10: Projects — Create

**User Story:** As an authenticated user, I want to create a new project, so that it is saved to the database and immediately visible in my project list.

#### Acceptance Criteria

1. WHEN the user submits a valid project creation form (name required), THE `Project_Service` SHALL insert a new row into the `projects` table with the current user's `user_id`.
2. WHEN the insert succeeds, THE `AppContext` SHALL prepend the new project to the local `projects` state without requiring a full refetch.
3. WHEN a project is created, THE `Activity_Service` SHALL insert an activity row with the message `'Project "<name>" was created'` and type `'project'`.
4. IF the insert fails, THEN THE `AppContext` SHALL expose the error message.
5. WHILE the create request is in flight, THE `AppContext` SHALL expose `projectMutating` as `true`.

---

### Requirement 11: Projects — Edit

**User Story:** As an authenticated user, I want to edit an existing project's details, so that the updated information is persisted in the database.

#### Acceptance Criteria

1. WHEN the user submits a valid project edit form, THE `Project_Service` SHALL execute an `UPDATE` on the `projects` table for the matching `id` where `user_id` equals the current user's id.
2. WHEN the update succeeds, THE `AppContext` SHALL replace the corresponding project in the local `projects` state with the updated data.
3. WHEN a project is edited, THE `Activity_Service` SHALL insert an activity row with the message `'Project "<name>" details updated'` and type `'project'`.
4. IF the update fails, THEN THE `AppContext` SHALL expose the error message.

---

### Requirement 12: Projects — Delete

**User Story:** As an authenticated user, I want to delete a project, so that it and all its tasks are permanently removed from the database.

#### Acceptance Criteria

1. WHEN the user confirms a project deletion, THE `Project_Service` SHALL execute a `DELETE` on the `projects` table for the matching `id`.
2. WHEN the delete succeeds, THE `AppContext` SHALL remove the project and all tasks with a matching `project_id` from local state.
3. IF the deleted project was the currently selected project, THEN THE `AppContext` SHALL set `selectedProjectId` to `null` and `activeTab` to `'projects'`.
4. WHEN a project is deleted, THE `Activity_Service` SHALL insert an activity row with the message `'Project "<name>" was deleted'` and type `'project'`.
5. IF the delete fails, THEN THE `AppContext` SHALL expose the error message.

---

### Requirement 13: Tasks — Fetch

**User Story:** As an authenticated user, I want all my tasks to be loaded from Supabase when I sign in, so that my task data is always accurate and up to date.

#### Acceptance Criteria

1. WHEN the authenticated user state is set, THE `Task_Service` SHALL fetch all rows from the `tasks` table where `project_id` is in the set of the current user's project IDs, ordered by `created_at` descending.
2. WHEN the fetch succeeds, THE `AppContext` SHALL store the result in the `tasks` state.
3. IF the fetch fails, THEN THE `AppContext` SHALL expose an error message and leave `tasks` as an empty array.
4. WHILE the tasks fetch is in flight, THE `AppContext` SHALL expose `tasksLoading` as `true`.

---

### Requirement 14: Tasks — Create

**User Story:** As an authenticated user, I want to create a new task within a project, so that it is persisted and immediately shown in the task list and Kanban board.

#### Acceptance Criteria

1. WHEN the user submits a valid task creation form (name and projectId required), THE `Task_Service` SHALL insert a new row into the `tasks` table.
2. WHEN the insert succeeds, THE `AppContext` SHALL prepend the new task to the local `tasks` state without requiring a full refetch.
3. WHEN a task is created, THE `Activity_Service` SHALL insert an activity row with the message `'Task "<name>" added to project "<projectName>"'` and type `'task'`.
4. IF the insert fails, THEN THE `AppContext` SHALL expose the error message.

---

### Requirement 15: Tasks — Edit

**User Story:** As an authenticated user, I want to edit an existing task's details, so that the changes are persisted in the database.

#### Acceptance Criteria

1. WHEN the user submits a valid task edit form, THE `Task_Service` SHALL execute an `UPDATE` on the `tasks` table for the matching `id`.
2. WHEN the update succeeds, THE `AppContext` SHALL replace the corresponding task in the local `tasks` state with the updated data.
3. WHEN a task is edited, THE `Activity_Service` SHALL insert an activity row with the message `'Task "<name>" details updated'` and type `'task'`.
4. IF the update fails, THEN THE `AppContext` SHALL expose the error message.

---

### Requirement 16: Tasks — Move (Status Change)

**User Story:** As an authenticated user, I want to drag a task to a different Kanban column or change its status, so that the new status is persisted immediately in the database.

#### Acceptance Criteria

1. WHEN the `moveTask` action is called with a task id and a new status value, THE `Task_Service` SHALL execute an `UPDATE` on the `tasks` table setting `status` for the matching `id`.
2. WHEN the update succeeds, THE `AppContext` SHALL update the `status` field of the corresponding task in local state.
3. WHEN a task status is changed, THE `Activity_Service` SHALL insert an activity row with the message `'Task "<name>" moved to <newStatus>'` and type `'status'`.
4. IF the update fails, THEN THE `AppContext` SHALL expose the error message and revert the local status to the previous value.

---

### Requirement 17: Tasks — Delete

**User Story:** As an authenticated user, I want to delete a task, so that it is permanently removed from the database.

#### Acceptance Criteria

1. WHEN the user confirms a task deletion, THE `Task_Service` SHALL execute a `DELETE` on the `tasks` table for the matching `id`.
2. WHEN the delete succeeds, THE `AppContext` SHALL remove the task from local `tasks` state.
3. WHEN a task is deleted, THE `Activity_Service` SHALL insert an activity row with the message `'Task "<name>" was deleted'` and type `'task'`.
4. IF the delete fails, THEN THE `AppContext` SHALL expose the error message.

---

### Requirement 18: Activities — Fetch and Persist

**User Story:** As an authenticated user, I want activity events to be saved in the database and shown in the dashboard, so that I have a persistent, real audit trail of my actions.

#### Acceptance Criteria

1. WHEN the authenticated user state is set, THE `Activity_Service` SHALL fetch the 20 most recent rows from the `activities` table where `user_id` equals the current user's id, ordered by `created_at` descending.
2. WHEN the fetch succeeds, THE `AppContext` SHALL store the result in the `activities` state.
3. WHEN any CRUD action in `Project_Service` or `Task_Service` completes successfully, THE `Activity_Service` SHALL insert a corresponding activity row into Supabase.
4. WHEN an activity is inserted, THE `AppContext` SHALL prepend it to the local `activities` state so the dashboard updates without a full refetch.
5. IF an activity fetch fails, THEN THE `AppContext` SHALL expose an error message and leave `activities` as an empty array.

---

### Requirement 19: Error Handling and Loading States

**User Story:** As a user, I want to see clear loading indicators while data is being fetched and meaningful error messages when something goes wrong, so that I always understand the application's current state.

#### Acceptance Criteria

1. THE `AppContext` SHALL expose granular loading flags — `authLoading`, `projectsLoading`, `tasksLoading`, `projectMutating` — as boolean values.
2. WHEN any Supabase operation fails, THE `AppContext` SHALL store a human-readable error string in an `error` field and make it available to consuming components.
3. WHEN a new Supabase operation begins, THE `AppContext` SHALL clear any previously stored `error` value.
4. WHILE `authLoading` is `true` on initial mount, THE `AppContext` SHALL render a full-screen loading state instead of the login form or the main application.
5. THE `AppContext` SHALL NOT store any project, task, or activity data in `localStorage`; all persistence SHALL be delegated to Supabase.

---

### Requirement 20: LocalStorage Removal

**User Story:** As a developer, I want all localStorage persistence code removed from AppContext, so that Supabase is the single source of truth and there are no stale local data conflicts.

#### Acceptance Criteria

1. THE `AppContext` SHALL NOT call `localStorage.setItem` or `localStorage.getItem` for `pf_user`, `pf_projects`, `pf_tasks`, or `pf_activities` keys.
2. THE `AppContext` SHALL NOT initialise `projects`, `tasks`, or `activities` state from hardcoded seed data or localStorage.
3. WHERE dark mode preference is stored, THE `AppContext` SHALL continue to persist `pf_darkmode` in `localStorage` as this is a UI preference, not user data.
