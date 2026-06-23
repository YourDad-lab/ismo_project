# Implementation Plan: Supabase Integration

## Overview

Replace the mock/localStorage data layer with a real Supabase backend. The implementation proceeds in phases: infrastructure setup, service layer, AppContext refactor, component wiring, and property-based tests. Each phase builds on the previous one, ending with all components wired together and all tests passing.

## Tasks

- [x] 1. Install dependencies and create environment configuration
  - Install `@supabase/supabase-js` as a production dependency via npm
  - Install `vitest`, `jsdom`, `@testing-library/react`, `@testing-library/jest-dom`, and `fast-check` as dev dependencies
  - Create `.env.example` with placeholder keys `VITE_SUPABASE_URL=` and `VITE_SUPABASE_ANON_KEY=`
  - Create `src/test/setup.js` that imports `@testing-library/jest-dom` for custom matchers
  - Update `vite.config.js` to add the vitest `test` block: `environment: 'jsdom'`, `setupFiles: ['src/test/setup.js']`, `globals: true`
  - _Requirements: 1.4, 19.1_

- [x] 2. Create the database migration file
  - Create `supabase/migrations/001_initial_schema.sql`
  - Write `CREATE TABLE profiles` with `id`, `name`, `email`, `created_at` columns (Requirement 2.1)
  - Write `CREATE TABLE projects` with all columns including `ON DELETE CASCADE` on `user_id` (Requirement 2.2)
  - Write `CREATE TABLE tasks` with all columns including `ON DELETE CASCADE` on `project_id` (Requirement 2.3)
  - Write `CREATE TABLE activities` with all columns including `ON DELETE CASCADE` on `user_id` (Requirement 2.4)
  - Add `ALTER TABLE … ENABLE ROW LEVEL SECURITY` for all four tables (Requirement 2.5)
  - Add RLS policies for each table using `auth.uid()` owner checks; the tasks policy JOINs through `projects` to check `user_id` (Requirement 2.6)
  - Add the `handle_new_user` trigger function and `AFTER INSERT ON auth.users` trigger (Requirement 2.7)
  - _Requirements: 2.1, 2.2, 2.3, 2.4, 2.5, 2.6, 2.7, 2.8_

- [x] 3. Implement `src/lib/supabaseClient.js`
  - Read `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` from `import.meta.env`
  - Throw a descriptive `Error` before calling `createClient` if either value is missing or empty
  - Export the singleton as `supabase`
  - _Requirements: 1.1, 1.2, 1.3_

  - [ ]* 3.1 Write unit test for supabaseClient missing-env guard
    - Mock `import.meta.env` to simulate missing variables; assert that importing the module throws with a descriptive message
    - _Requirements: 1.3_

- [x] 4. Implement `src/services/authService.js`
  - Implement `signUp(email, password, name)`: call `supabase.auth.signUp`, then UPDATE `profiles` to set name on success; return `{ data, error }`
  - Implement `signIn(email, password)`: call `supabase.auth.signInWithPassword`; return `{ data, error }`
  - Implement `signOut()`: call `supabase.auth.signOut`; return `{ error }`
  - Implement `getSession()`: call `supabase.auth.getSession`; return `{ data: { session }, error }`
  - Implement `onAuthStateChange(callback)`: wrap `supabase.auth.onAuthStateChange`; return the subscription object
  - Implement `updateProfile(userId, name, email)`: UPDATE `profiles` row AND call `supabase.auth.updateUser({ email })`; return `{ data, error }`
  - Implement `changePassword(newPassword)`: call `supabase.auth.updateUser({ password: newPassword })`; return `{ data, error }`
  - Implement `fetchProfile(userId)`: SELECT single row from `profiles` by `id`; return `{ data: Profile, error }`
  - _Requirements: 3.1, 3.2, 3.3, 4.1, 4.3, 5.1, 5.3, 6.1, 7.1, 7.2, 8.1, 8.3_

  - [ ]* 4.1 Write unit test for authService.signUp error propagation
    - Mock the Supabase client to return `{ data: null, error: { message: 'Email already in use' } }` from `auth.signUp`; assert the returned `error` field is non-null and contains the message
    - _Requirements: 3.3, 3.5_

- [x] 5. Implement `src/services/projectService.js`
  - Implement `fetchProjects(userId)`: SELECT WHERE `user_id = userId` ORDER BY `created_at DESC`; return `{ data, error }`
  - Implement `createProject(userId, projectData)`: INSERT with `user_id`, call `.select().single()` to return the inserted row; return `{ data, error }`
  - Implement `updateProject(projectId, projectData)`: UPDATE WHERE `id = projectId`, call `.select().single()`; return `{ data, error }`
  - Implement `deleteProject(projectId)`: DELETE WHERE `id = projectId`; return `{ error }`
  - _Requirements: 9.1, 10.1, 11.1, 12.1_

- [x] 6. Implement `src/services/taskService.js`
  - Implement `fetchTasks(projectIds)`: SELECT WHERE `project_id IN (projectIds)` ORDER BY `created_at DESC`; handle empty array case (skip query, return `[]`)
  - Implement `createTask(taskData)`: INSERT, call `.select().single()`; return `{ data, error }`
  - Implement `updateTask(taskId, taskData)`: UPDATE WHERE `id = taskId`, call `.select().single()`; return `{ data, error }`
  - Implement `moveTask(taskId, newStatus)`: UPDATE `status` only WHERE `id = taskId`; return `{ error }`
  - Implement `deleteTask(taskId)`: DELETE WHERE `id = taskId`; return `{ error }`
  - _Requirements: 13.1, 14.1, 15.1, 16.1, 17.1_

- [x] 7. Implement `src/services/activityService.js`
  - Implement `fetchActivities(userId)`: SELECT WHERE `user_id = userId` ORDER BY `created_at DESC` LIMIT 20; return `{ data, error }`
  - Implement `insertActivity(userId, message, type)`: INSERT, call `.select().single()`; return `{ data, error }`
  - _Requirements: 18.1, 18.3_

- [x] 8. Checkpoint — verify service layer
  - Ensure all four service files and `supabaseClient.js` have no ESLint errors
  - Ensure all unit tests written so far pass, ask the user if questions arise.

- [x] 9. Refactor `src/context/AppContext.jsx` — auth and session
  - Remove all mock seed data constants (`initialProjects`, `initialTasks`, `initialActivities`) and mock user objects
  - Remove all `localStorage.setItem` / `localStorage.getItem` calls for `pf_user`, `pf_projects`, `pf_tasks`, `pf_activities`
  - Keep only `pf_darkmode` localStorage persistence
  - Add loading and error state fields: `authLoading` (default `true`), `projectsLoading`, `tasksLoading`, `projectMutating`, `profileLoading`, `passwordLoading` (all default `false`), `error` (default `null`)
  - On mount: call `authService.getSession()`; if session found, load profile then call `loadUserData`; set `authLoading = false`
  - Subscribe to `authService.onAuthStateChange`; on `SIGNED_OUT` clear user/projects/tasks/activities; unsubscribe on unmount
  - Implement `login(email, password)`: clear error, set `authLoading = true`, call `authService.signIn`, on success fetch profile + call `loadUserData`, on error set error; always set `authLoading = false`
  - Implement `register(name, email, password)`: clear error, set `authLoading = true`, call `authService.signUp`, on success fetch profile + call `loadUserData`, on error set error; always set `authLoading = false`
  - Implement `logout()`: call `authService.signOut`, clear user/projects/tasks/activities, reset `activeTab` to `'dashboard'` and `selectedProjectId` to `null`
  - _Requirements: 3.4, 4.2, 4.4, 5.1, 5.2, 5.3, 5.4, 5.5, 6.1, 6.2, 6.3, 19.1, 19.3, 19.4, 20.1, 20.2, 20.3_

- [x] 10. Refactor `src/context/AppContext.jsx` — data fetch helper and project/task mutations
  - Extract `loadUserData(userId)` async function: fetch projects (set `projectsLoading = true`), then fetch tasks using returned project IDs (set `tasksLoading = true`), then fetch activities; store all results; on any fetch error set `error` and leave collection as `[]`
  - Rewrite `createProject`: set `projectMutating = true`, clear error, call `projectService.createProject`, on success prepend to `projects` and call `activityService.insertActivity` with `'Project "<name>" was created'`/`'project'`; prepend new activity; on error set error; always clear `projectMutating`
  - Rewrite `editProject`: clear error, call `projectService.updateProject`, on success replace matching item in `projects`; log activity `'Project "<name>" details updated'`; on error set error
  - Rewrite `deleteProject`: clear error, call `projectService.deleteProject`, on success filter project + cascade-filter tasks, reset `selectedProjectId`/`activeTab` if needed; log activity `'Project "<name>" was deleted'`; on error set error
  - Rewrite `createTask`: clear error, call `taskService.createTask`, on success prepend to `tasks`; log activity `'Task "<name>" added to project "<projectName>"'`; on error set error
  - Rewrite `editTask`: clear error, call `taskService.updateTask`, on success replace matching task; log activity `'Task "<name>" details updated'`; on error set error
  - Rewrite `moveTask`: capture `previousStatus`, optimistically update `tasks` status immediately; call `taskService.moveTask`; on error revert task status and set error; on success log activity `'Task "<name>" moved to <newStatus>'`
  - Rewrite `deleteTask`: clear error, call `taskService.deleteTask`, on success filter from `tasks`; log activity `'Task "<name>" was deleted'`; on error set error
  - Rewrite `updateProfile(name, email)`: set `profileLoading = true`, clear error, call `authService.updateProfile`, on success update `user` state; on error set error; always clear `profileLoading`
  - Add `changePassword(newPassword)`: set `passwordLoading = true`, clear error, call `authService.changePassword`; on error set error; always clear `passwordLoading`; return `{ success: !error }`
  - Expose `profileLoading`, `passwordLoading`, `changePassword`, and all new loading/error fields in the context value
  - _Requirements: 9.1–9.4, 10.1–10.5, 11.1–11.4, 12.1–12.5, 13.1–13.4, 14.1–14.4, 15.1–15.4, 16.1–16.4, 17.1–17.4, 18.1–18.5, 7.1–7.5, 8.1–8.4_

- [x] 11. Checkpoint — AppContext refactor complete
  - Ensure all new flags and actions are present in the context value object
  - Ensure no mock seed data or stale localStorage calls remain
  - Ensure all tests pass, ask the user if questions arise.

- [x] 12. Update `src/App.jsx` — full-screen loading gate
  - Read `authLoading` from AppContext in `MainAppContent`
  - While `authLoading` is `true`, render a full-screen centered spinner instead of login form or main app
  - _Requirements: 5.5, 19.4_

  - [ ]* 12.1 Write unit test for App loading gate
    - Mock AppContext to provide `authLoading: true`; assert spinner renders and Login does not render
    - _Requirements: 19.4_

- [x] 13. Update `src/components/Auth/Login.jsx` — wire to async context
  - Remove the `setTimeout` simulation; make `handleSubmit` async and call `await login(email, password)`
  - Remove local `loading` state; use `authLoading` from AppContext for the button disabled/spinner condition
  - Display `error` from AppContext in the error banner (alongside any local validation errors)
  - _Requirements: 4.1, 4.3, 4.4_

- [x] 14. Update `src/components/Auth/Register.jsx` — wire to async context
  - Remove the `setTimeout` simulation; make `handleSubmit` async and call `await register(name, email, password)`
  - Remove local `loading` state; use `authLoading` from AppContext for the button disabled/spinner condition
  - Display `error` from AppContext in the error banner
  - _Requirements: 3.1, 3.3, 3.4, 3.5_

- [x] 15. Update `src/components/Settings/ProfileSettings.jsx` — wire async profile and password
  - Make `handleUpdateProfile` async; call `await updateProfile(name, email)`; read `error` from context to display failures
  - Make `handleChangePassword` async; remove the mock success block; call `await changePassword(newPassword)`; read `error` from context
  - Disable the Update Profile button while `profileLoading` is true; disable Change Password button while `passwordLoading` is true
  - _Requirements: 7.1, 7.2, 7.3, 7.4, 7.5, 8.1, 8.2, 8.3, 8.4_

- [x] 16. Checkpoint — all components wired
  - Ensure all components compile with no ESLint errors
  - Ensure all tests pass, ask the user if questions arise.

- [x] 17. Write property-based tests — error propagation and sign-out (Properties 1 and 2)
  - Create `src/test/appContext.property.test.js`
  - Import `fc` from `fast-check`; set up a helper that instantiates actions with injected mock service dependencies

  - [x]* 17.1 Write property test for Property 1: Error propagation preserves the Supabase message
    - `// Feature: supabase-integration, Property 1: Error propagation preserves the Supabase message`
    - Use `fc.string({ minLength: 1 })` to generate error messages; for each action (login, register, createProject, editProject, deleteProject, createTask, editTask, deleteTask), mock the relevant service to return `{ data: null, error: { message: generated } }`; call the action; assert `error` state is non-null and non-empty
    - **Validates: Requirements 3.3, 4.3, 7.4, 8.3, 10.4, 12.5, 19.2**

  - [x]* 17.2 Write property test for Property 2: Sign-out clears all user data from state
    - `// Feature: supabase-integration, Property 2: Sign-out clears all user data from state`
    - Use `fc.record({ projects: fc.array(fc.record({ id: fc.uuid() }), { minLength: 1 }), tasks: fc.array(fc.record({ id: fc.uuid() }), { minLength: 1 }), activities: fc.array(fc.record({ id: fc.uuid() }), { minLength: 1 }) })` to generate pre-existing state; mock `authService.signOut` returning `{ error: null }`; call logout; assert user is null and all three arrays are `[]`
    - **Validates: Requirements 5.4, 6.2**

- [x] 18. Write property-based tests — sign-in mapping and fetch invariants (Properties 3, 6, 7)

  - [x]* 18.1 Write property test for Property 3: Sign-in correctly maps profile to user state
    - `// Feature: supabase-integration, Property 3: Sign-in/session-restore correctly maps profile to user state`
    - Use `fc.record({ id: fc.uuid(), name: fc.string({ minLength: 1 }), email: fc.emailAddress() })` to generate profiles; mock `authService.signIn` returning `{ data: { user: { id: profile.id } }, error: null }` and `authService.fetchProfile` returning `{ data: profile, error: null }`; call login; assert `user.id === profile.id && user.name === profile.name && user.email === profile.email`
    - **Validates: Requirements 4.2, 5.2**

  - [x]* 18.2 Write property test for Property 6: Fetch results are stored completely and unmodified in state
    - `// Feature: supabase-integration, Property 6: Fetch results are stored completely and unmodified in state`
    - Generate arrays of project, task, and activity objects with `fc.array`; mock the three fetch services to return those arrays; call `loadUserData`; assert deep equality between the generated arrays and the resulting state
    - **Validates: Requirements 9.2, 13.2, 18.2**

  - [x]* 18.3 Write property test for Property 7: Fetch failures leave the collection as an empty array
    - `// Feature: supabase-integration, Property 7: Fetch failures leave the collection as an empty array`
    - Use `fc.string({ minLength: 1 })` for error messages; mock all fetch services to return `{ data: null, error: { message: generated } }`; call `loadUserData`; assert each of `projects`, `tasks`, `activities` is `[]` and `error` is a non-null, non-empty string
    - **Validates: Requirements 9.3, 13.3, 18.5**

- [x] 19. Write property-based tests — create, update, delete invariants (Properties 4, 8, 9)

  - [x]* 19.1 Write property test for Property 4: Create operations prepend the new item to the corresponding list
    - `// Feature: supabase-integration, Property 4: Create operations prepend the new item to the corresponding list`
    - Use `fc.array(fc.record({ id: fc.uuid(), name: fc.string() }))` for existing lists and `fc.record(...)` for the new item; mock service create to return the new item; call `createProject` / `createTask`; assert `result[0]` deep-equals the new item and `result.slice(1)` deep-equals the original list
    - **Validates: Requirements 10.2, 14.2, 18.4**

  - [x]* 19.2 Write property test for Property 8: Update operations replace the correct item in the list
    - `// Feature: supabase-integration, Property 8: Update operations replace the correct item in the list`
    - Use `fc.array(fc.record({ id: fc.uuid(), name: fc.string() }), { minLength: 1 })` then pick one element's id; mock service update to return the modified item; call `editProject` / `editTask`; assert list has same length, updated item appears at the original index, no item retains old field values
    - **Validates: Requirements 11.2, 15.2**

  - [x]* 19.3 Write property test for Property 9: Delete operations remove the correct item and cascade to related items
    - `// Feature: supabase-integration, Property 9: Delete operations remove the correct item (and cascade to related items)`
    - For project delete: generate projects array and tasks array sharing some project IDs; mock `projectService.deleteProject` returning `{ error: null }`; call `deleteProject(id)`; assert no project with that id remains and no task with `project_id === id` remains
    - For task delete: generate tasks array; mock `taskService.deleteTask` returning `{ error: null }`; call `deleteTask(id)`; assert no task with that id remains
    - **Validates: Requirements 12.2, 17.2**

- [x] 20. Write property-based tests — moveTask rollback and activity message format (Properties 10 and 5)

  - [x]* 20.1 Write property test for Property 10: moveTask reverts to the original status on failure
    - `// Feature: supabase-integration, Property 10: moveTask reverts to the original status on failure`
    - Use `fc.array(fc.record({ id: fc.uuid(), status: fc.constantFrom('Pending', 'In Progress', 'Completed') }), { minLength: 1 })` to generate a tasks array; pick a random task; mock `taskService.moveTask` to return `{ error: { message: 'network error' } }`; call `moveTask(taskId, newStatus)` where `newStatus` differs from current; assert the task's status in state is unchanged from before the call
    - **Validates: Requirements 16.4**

  - [x]* 20.2 Write property test for Property 5: Activity messages follow the correct format for each operation type
    - `// Feature: supabase-integration, Property 5: Activity messages follow the correct format for each operation type`
    - Use `fc.string({ minLength: 1 })` for project and task names; use `fc.constantFrom('Pending', 'In Progress', 'Completed')` for statuses; spy on `activityService.insertActivity`; call each action (createProject, editProject, deleteProject, createTask, editTask, deleteTask, moveTask) with the generated inputs; assert the `message` argument matches the exact template strings from the design (e.g., `'Project "<name>" was created'`)
    - **Validates: Requirements 10.3, 11.3, 12.4, 14.3, 15.3, 16.3, 17.3**

- [x] 21. Final checkpoint — all tests green
  - Run `npx vitest --run` and confirm every test passes
  - Ensure no ESLint errors remain across all new and modified files
  - Ensure all tests pass, ask the user if questions arise.

## Notes

- Tasks marked with `*` are optional and can be skipped for faster MVP
- Each task references specific requirements for traceability
- Checkpoints ensure incremental validation at safe boundaries
- Property tests use `fast-check` with a minimum of 100 iterations each and are tagged with `// Feature: supabase-integration, Property N: <text>`
- Unit tests validate specific examples and edge cases; property tests validate universal invariants
- The `moveTask` optimistic-revert pattern (Property 10) is the most critical runtime correctness property
- Integration tests against a live Supabase Docker instance (RLS verification, cascade deletes) are out of scope for this task list and should be run manually