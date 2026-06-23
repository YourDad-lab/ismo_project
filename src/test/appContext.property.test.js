import { describe, it, expect, vi } from 'vitest'
import { renderHook, act } from '@testing-library/react'
import { useContext } from 'react'
import * as fc from 'fast-check'
import { AppProvider, AppContext } from '../context/AppContext'
import * as authService from '../services/authService'
import * as projectService from '../services/projectService'
import * as taskService from '../services/taskService'
import * as activityService from '../services/activityService'

vi.mock('../services/authService')
vi.mock('../services/projectService')
vi.mock('../services/taskService')
vi.mock('../services/activityService')

// Configure default mock implementations
vi.mocked(authService.getSession).mockResolvedValue({ data: { session: null }, error: null })
vi.mocked(authService.onAuthStateChange).mockReturnValue({ data: { subscription: { unsubscribe: vi.fn() } } })

function setupLoggedInUser(profile, projects = [], tasks = [], activities = []) {
  vi.mocked(authService.getSession).mockResolvedValue({
    data: { session: { user: { id: profile.id } } },
    error: null
  })
  vi.mocked(authService.fetchProfile).mockResolvedValue({
    data: profile,
    error: null
  })
  vi.mocked(projectService.fetchProjects).mockResolvedValue({
    data: projects,
    error: null
  })
  vi.mocked(taskService.fetchTasks).mockResolvedValue({
    data: tasks,
    error: null
  })
  vi.mocked(activityService.fetchActivities).mockResolvedValue({
    data: activities,
    error: null
  })
}

describe('AppContext Property-Based Tests', () => {
  // Feature: supabase-integration, Property 1: Error propagation preserves the Supabase message
  it('Property 1: Error propagation preserves the Supabase message for various actions', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.string({ minLength: 1 }),
        async (errorMessage) => {
          const profile = { id: 'user-123', name: 'John Doe', email: 'john@example.com' }
          setupLoggedInUser(profile)

          // 1. Test login error propagation
          {
            vi.mocked(authService.getSession).mockResolvedValue({ data: { session: null }, error: null })
            const { result } = renderHook(() => useContext(AppContext), { wrapper: AppProvider })
            await act(async () => {
              await new Promise(resolve => setTimeout(resolve, 0))
            })
            vi.mocked(authService.signIn).mockResolvedValue({ data: null, error: { message: errorMessage } })
            await act(async () => {
              await result.current.login('test@test.com', 'pass')
            })
            expect(result.current.error).toBe(errorMessage)
          }

          // 2. Test register error propagation
          {
            vi.mocked(authService.getSession).mockResolvedValue({ data: { session: null }, error: null })
            const { result } = renderHook(() => useContext(AppContext), { wrapper: AppProvider })
            await act(async () => {
              await new Promise(resolve => setTimeout(resolve, 0))
            })
            vi.mocked(authService.signUp).mockResolvedValue({ data: null, error: { message: errorMessage } })
            await act(async () => {
              await result.current.register('Name', 'test@test.com', 'pass')
            })
            expect(result.current.error).toBe(errorMessage)
          }

          // 3. Test createProject error propagation
          {
            setupLoggedInUser(profile)
            const { result } = renderHook(() => useContext(AppContext), { wrapper: AppProvider })
            await act(async () => {
              await new Promise(resolve => setTimeout(resolve, 0))
            })
            vi.mocked(projectService.createProject).mockResolvedValue({ data: null, error: { message: errorMessage } })
            await act(async () => {
              await result.current.createProject({ name: 'New Project' })
            })
            expect(result.current.error).toBe(errorMessage)
          }

          // 4. Test editProject error propagation
          {
            setupLoggedInUser(profile)
            const { result } = renderHook(() => useContext(AppContext), { wrapper: AppProvider })
            await act(async () => {
              await new Promise(resolve => setTimeout(resolve, 0))
            })
            vi.mocked(projectService.updateProject).mockResolvedValue({ data: null, error: { message: errorMessage } })
            await act(async () => {
              await result.current.editProject('proj-1', { name: 'Updated Project' })
            })
            expect(result.current.error).toBe(errorMessage)
          }

          // 5. Test deleteProject error propagation
          {
            setupLoggedInUser(profile)
            const { result } = renderHook(() => useContext(AppContext), { wrapper: AppProvider })
            await act(async () => {
              await new Promise(resolve => setTimeout(resolve, 0))
            })
            vi.mocked(projectService.deleteProject).mockResolvedValue({ error: { message: errorMessage } })
            await act(async () => {
              await result.current.deleteProject('proj-1')
            })
            expect(result.current.error).toBe(errorMessage)
          }

          // 6. Test createTask error propagation
          {
            setupLoggedInUser(profile)
            const { result } = renderHook(() => useContext(AppContext), { wrapper: AppProvider })
            await act(async () => {
              await new Promise(resolve => setTimeout(resolve, 0))
            })
            vi.mocked(taskService.createTask).mockResolvedValue({ data: null, error: { message: errorMessage } })
            await act(async () => {
              await result.current.createTask({ name: 'New Task', project_id: 'proj-1' })
            })
            expect(result.current.error).toBe(errorMessage)
          }

          // 7. Test editTask error propagation
          {
            setupLoggedInUser(profile)
            const { result } = renderHook(() => useContext(AppContext), { wrapper: AppProvider })
            await act(async () => {
              await new Promise(resolve => setTimeout(resolve, 0))
            })
            vi.mocked(taskService.updateTask).mockResolvedValue({ data: null, error: { message: errorMessage } })
            await act(async () => {
              await result.current.editTask('task-1', { name: 'Updated Task' })
            })
            expect(result.current.error).toBe(errorMessage)
          }

          // 8. Test deleteTask error propagation
          {
            setupLoggedInUser(profile)
            const { result } = renderHook(() => useContext(AppContext), { wrapper: AppProvider })
            await act(async () => {
              await new Promise(resolve => setTimeout(resolve, 0))
            })
            vi.mocked(taskService.deleteTask).mockResolvedValue({ error: { message: errorMessage } })
            await act(async () => {
              await result.current.deleteTask('task-1')
            })
            expect(result.current.error).toBe(errorMessage)
          }
        }
      ),
      { numRuns: 20 }
    )
  })

  // Feature: supabase-integration, Property 2: Sign-out clears all user data from state
  it('Property 2: Sign-out clears all user data from state', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.record({
          projects: fc.array(fc.record({ id: fc.uuid() }), { minLength: 1 }),
          tasks: fc.array(fc.record({ id: fc.uuid() }), { minLength: 1 }),
          activities: fc.array(fc.record({ id: fc.uuid() }), { minLength: 1 })
        }),
        async (seededState) => {
          const profile = { id: 'user-123', name: 'John Doe', email: 'john@example.com' }
          setupLoggedInUser(profile, seededState.projects, seededState.tasks, seededState.activities)

          const { result } = renderHook(() => useContext(AppContext), { wrapper: AppProvider })
          await act(async () => {
            await new Promise(resolve => setTimeout(resolve, 0))
          })

          expect(result.current.user).toBeDefined()
          expect(result.current.projects.length).toBe(seededState.projects.length)
          expect(result.current.tasks.length).toBe(seededState.tasks.length)
          expect(result.current.activities.length).toBe(seededState.activities.length)

          vi.mocked(authService.signOut).mockResolvedValue({ error: null })
          await act(async () => {
            await result.current.logout()
          })

          expect(result.current.user).toBeNull()
          expect(result.current.projects).toEqual([])
          expect(result.current.tasks).toEqual([])
          expect(result.current.activities).toEqual([])
        }
      ),
      { numRuns: 30 }
    )
  })

  // Feature: supabase-integration, Property 3: Sign-in/session-restore correctly maps profile to user state
  it('Property 3: Sign-in correctly maps profile to user state', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.record({
          id: fc.uuid(),
          name: fc.string({ minLength: 1 }),
          email: fc.emailAddress()
        }),
        async (profile) => {
          vi.mocked(authService.getSession).mockResolvedValue({ data: { session: null }, error: null })
          
          const { result } = renderHook(() => useContext(AppContext), { wrapper: AppProvider })
          await act(async () => {
            await new Promise(resolve => setTimeout(resolve, 0))
          })

          vi.mocked(authService.signIn).mockResolvedValue({ data: { user: { id: profile.id } }, error: null })
          vi.mocked(authService.fetchProfile).mockResolvedValue({ data: profile, error: null })
          vi.mocked(projectService.fetchProjects).mockResolvedValue({ data: [], error: null })
          vi.mocked(taskService.fetchTasks).mockResolvedValue({ data: [], error: null })
          vi.mocked(activityService.fetchActivities).mockResolvedValue({ data: [], error: null })

          await act(async () => {
            await result.current.login(profile.email, 'password123')
          })

          expect(result.current.user).toEqual({
            id: profile.id,
            name: profile.name,
            email: profile.email
          })
        }
      ),
      { numRuns: 30 }
    )
  })

  // Feature: supabase-integration, Property 6: Fetch results are stored completely and unmodified in state
  it('Property 6: Fetch results are stored completely and unmodified in state', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.record({
          projects: fc.array(fc.record({ id: fc.uuid(), name: fc.string() })),
          tasks: fc.array(fc.record({ id: fc.uuid(), projectId: fc.uuid(), name: fc.string(), status: fc.string(), priority: fc.string(), dueDate: fc.string() })),
          activities: fc.array(fc.record({ id: fc.uuid(), message: fc.string(), type: fc.string() }))
        }),
        async (seededData) => {
          const profile = { id: 'user-123', name: 'John Doe', email: 'john@example.com' }
          setupLoggedInUser(profile, seededData.projects, seededData.tasks, seededData.activities)

          const { result } = renderHook(() => useContext(AppContext), { wrapper: AppProvider })
          await act(async () => {
            await new Promise(resolve => setTimeout(resolve, 0))
          })

          expect(result.current.projects).toEqual(seededData.projects)
          expect(result.current.tasks).toEqual(seededData.tasks)
          expect(result.current.activities).toEqual(seededData.activities)
        }
      ),
      { numRuns: 30 }
    )
  })

  // Feature: supabase-integration, Property 7: Fetch failures leave the collection as an empty array
  it('Property 7: Fetch failures leave the collection as an empty array', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.string({ minLength: 1 }),
        async (errorMessage) => {
          const profile = { id: 'user-123', name: 'John Doe', email: 'john@example.com' }
          vi.mocked(authService.getSession).mockResolvedValue({
            data: { session: { user: { id: profile.id } } },
            error: null
          })
          vi.mocked(authService.fetchProfile).mockResolvedValue({
            data: profile,
            error: null
          })
          vi.mocked(projectService.fetchProjects).mockResolvedValue({
            data: null,
            error: { message: errorMessage }
          })
          vi.mocked(taskService.fetchTasks).mockResolvedValue({
            data: null,
            error: { message: errorMessage }
          })
          vi.mocked(activityService.fetchActivities).mockResolvedValue({
            data: null,
            error: { message: errorMessage }
          })

          const { result } = renderHook(() => useContext(AppContext), { wrapper: AppProvider })
          await act(async () => {
            await new Promise(resolve => setTimeout(resolve, 0))
          })

          expect(result.current.projects).toEqual([])
          expect(result.current.tasks).toEqual([])
          expect(result.current.activities).toEqual([])
          expect(result.current.error).toBe(errorMessage)
        }
      ),
      { numRuns: 30 }
    )
  })

  // Feature: supabase-integration, Property 4: Create operations prepend the new item to the corresponding list
  it('Property 4: Create operations prepend the new item to the corresponding list', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.record({
          projects: fc.array(fc.record({ id: fc.uuid(), name: fc.string() })),
          newProject: fc.record({ id: fc.uuid(), name: fc.string() }),
          tasks: fc.array(fc.record({ id: fc.uuid(), name: fc.string() })),
          newTask: fc.record({ id: fc.uuid(), name: fc.string(), project_id: fc.constant('proj-123') }),
          activity: fc.record({ id: fc.uuid(), message: fc.string(), type: fc.string() })
        }),
        async (testData) => {
          const profile = { id: 'user-123', name: 'John Doe', email: 'john@example.com' }
          
          // Test createProject
          {
            setupLoggedInUser(profile, testData.projects, [], [])
            const { result } = renderHook(() => useContext(AppContext), { wrapper: AppProvider })
            await act(async () => {
              await new Promise(resolve => setTimeout(resolve, 0))
            })

            vi.mocked(projectService.createProject).mockResolvedValue({ data: testData.newProject, error: null })
            vi.mocked(activityService.insertActivity).mockResolvedValue({ data: testData.activity, error: null })

            await act(async () => {
              await result.current.createProject({ name: testData.newProject.name })
            })

            expect(result.current.projects[0]).toEqual(testData.newProject)
            expect(result.current.projects.slice(1)).toEqual(testData.projects)
          }

          // Test createTask
          {
            setupLoggedInUser(profile, [{ id: 'proj-123', name: 'Proj 123' }], testData.tasks, [])
            const { result } = renderHook(() => useContext(AppContext), { wrapper: AppProvider })
            await act(async () => {
              await new Promise(resolve => setTimeout(resolve, 0))
            })

            vi.mocked(taskService.createTask).mockResolvedValue({ data: testData.newTask, error: null })
            vi.mocked(activityService.insertActivity).mockResolvedValue({ data: testData.activity, error: null })

            await act(async () => {
              await result.current.createTask({ name: testData.newTask.name, project_id: 'proj-123' })
            })

            expect(result.current.tasks[0]).toEqual(testData.newTask)
            expect(result.current.tasks.slice(1)).toEqual(testData.tasks)
          }
        }
      ),
      { numRuns: 30 }
    )
  })

  // Feature: supabase-integration, Property 8: Update operations replace the correct item in the list
  it('Property 8: Update operations replace the correct item in the list', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.array(fc.record({ id: fc.uuid(), name: fc.string() }), { minLength: 1 }),
        fc.string({ minLength: 1 }),
        async (list, newName) => {
          const profile = { id: 'user-123', name: 'John Doe', email: 'john@example.com' }
          const targetIndex = Math.floor(Math.random() * list.length)
          const targetItem = list[targetIndex]
          const updatedItem = { ...targetItem, name: newName }

          // Test editProject
          {
            setupLoggedInUser(profile, list, [], [])
            const { result } = renderHook(() => useContext(AppContext), { wrapper: AppProvider })
            await act(async () => {
              await new Promise(resolve => setTimeout(resolve, 0))
            })

            vi.mocked(projectService.updateProject).mockResolvedValue({ data: updatedItem, error: null })
            vi.mocked(activityService.insertActivity).mockResolvedValue({ data: { id: 'act-1' }, error: null })

            await act(async () => {
              await result.current.editProject(targetItem.id, { name: newName })
            })

            expect(result.current.projects.length).toBe(list.length)
            expect(result.current.projects[targetIndex]).toEqual(updatedItem)
            for (let i = 0; i < list.length; i++) {
              if (i !== targetIndex) {
                expect(result.current.projects[i]).toEqual(list[i])
              }
            }
          }

          // Test editTask
          {
            setupLoggedInUser(profile, [], list, [])
            const { result } = renderHook(() => useContext(AppContext), { wrapper: AppProvider })
            await act(async () => {
              await new Promise(resolve => setTimeout(resolve, 0))
            })

            vi.mocked(taskService.updateTask).mockResolvedValue({ data: updatedItem, error: null })
            vi.mocked(activityService.insertActivity).mockResolvedValue({ data: { id: 'act-1' }, error: null })

            await act(async () => {
              await result.current.editTask(targetItem.id, { name: newName })
            })

            expect(result.current.tasks.length).toBe(list.length)
            expect(result.current.tasks[targetIndex]).toEqual(updatedItem)
            for (let i = 0; i < list.length; i++) {
              if (i !== targetIndex) {
                expect(result.current.tasks[i]).toEqual(list[i])
              }
            }
          }
        }
      ),
      { numRuns: 30 }
    )
  })

  // Feature: supabase-integration, Property 9: Delete operations remove the correct item (and cascade to related items)
  it('Property 9: Delete operations remove the correct item and cascade', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.array(fc.record({ id: fc.uuid(), name: fc.string() }), { minLength: 1 }),
        fc.array(fc.record({ id: fc.uuid(), name: fc.string() }), { minLength: 1 }),
        async (projectsList, tasksList) => {
          const profile = { id: 'user-123', name: 'John Doe', email: 'john@example.com' }
          const targetProj = projectsList[0]
          
          const mappedTasksList = tasksList.map((t, idx) => {
            return {
              ...t,
              project_id: idx % 2 === 0 ? targetProj.id : 'other-proj'
            }
          })

          // Test project delete
          {
            setupLoggedInUser(profile, projectsList, mappedTasksList, [])
            const { result } = renderHook(() => useContext(AppContext), { wrapper: AppProvider })
            await act(async () => {
              await new Promise(resolve => setTimeout(resolve, 0))
            })

            vi.mocked(projectService.deleteProject).mockResolvedValue({ error: null })
            vi.mocked(activityService.insertActivity).mockResolvedValue({ data: { id: 'act-1' }, error: null })

            await act(async () => {
              await result.current.deleteProject(targetProj.id)
            })

            expect(result.current.projects.find(p => p.id === targetProj.id)).toBeUndefined()
            expect(result.current.projects.length).toBe(projectsList.length - 1)
            expect(result.current.tasks.filter(t => t.project_id === targetProj.id)).toEqual([])
            expect(result.current.tasks.length).toBe(mappedTasksList.filter(t => t.project_id !== targetProj.id).length)
          }

          // Test task delete
          {
            const targetTask = mappedTasksList[0]
            setupLoggedInUser(profile, projectsList, mappedTasksList, [])
            const { result } = renderHook(() => useContext(AppContext), { wrapper: AppProvider })
            await act(async () => {
              await new Promise(resolve => setTimeout(resolve, 0))
            })

            vi.mocked(taskService.deleteTask).mockResolvedValue({ error: null })
            vi.mocked(activityService.insertActivity).mockResolvedValue({ data: { id: 'act-1' }, error: null })

            await act(async () => {
              await result.current.deleteTask(targetTask.id)
            })

            expect(result.current.tasks.find(t => t.id === targetTask.id)).toBeUndefined()
            expect(result.current.tasks.length).toBe(mappedTasksList.length - 1)
          }
        }
      ),
      { numRuns: 30 }
    )
  })

  // Feature: supabase-integration, Property 10: moveTask reverts to the original status on failure
  it('Property 10: moveTask reverts to the original status on failure', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.array(fc.record({ 
          id: fc.uuid(), 
          name: fc.string(),
          status: fc.constantFrom('Pending', 'In Progress', 'Completed') 
        }), { minLength: 1 }),
        fc.constantFrom('Pending', 'In Progress', 'Completed'),
        async (tasksList, targetStatus) => {
          const profile = { id: 'user-123', name: 'John Doe', email: 'john@example.com' }
          const targetTask = tasksList[0]

          const newStatus = targetTask.status === targetStatus 
            ? (targetTask.status === 'Completed' ? 'Pending' : 'Completed')
            : targetStatus

          setupLoggedInUser(profile, [], tasksList, [])
          const { result } = renderHook(() => useContext(AppContext), { wrapper: AppProvider })
          await act(async () => {
            await new Promise(resolve => setTimeout(resolve, 0))
          })

          vi.mocked(taskService.moveTask).mockResolvedValue({ error: { message: 'network error' } })

          await act(async () => {
            await result.current.moveTask(targetTask.id, newStatus)
          })

          const taskInState = result.current.tasks.find(t => t.id === targetTask.id)
          expect(taskInState.status).toBe(targetTask.status)
          expect(result.current.error).toBe('network error')
        }
      ),
      { numRuns: 30 }
    )
  })

  // Feature: supabase-integration, Property 5: Activity messages follow the correct format for each operation type
  it('Property 5: Activity messages follow the correct format for each operation type', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.string({ minLength: 1 }), // projectName
        fc.string({ minLength: 1 }), // taskName
        fc.constantFrom('Pending', 'In Progress', 'Completed'), // status
        async (projectName, taskName, newStatus) => {
          const profile = { id: 'user-123', name: 'John Doe', email: 'john@example.com' }
          const project = { id: 'proj-123', name: projectName }
          const task = { id: 'task-123', projectId: 'proj-123', name: taskName, status: 'Pending' }

          const insertSpy = vi.mocked(activityService.insertActivity).mockResolvedValue({
            data: { id: 'act-1', message: 'test', type: 'test' },
            error: null
          })

          // 1. createProject
          {
            setupLoggedInUser(profile, [], [], [])
            const { result } = renderHook(() => useContext(AppContext), { wrapper: AppProvider })
            await act(async () => { await new Promise(resolve => setTimeout(resolve, 0)) })
            vi.mocked(projectService.createProject).mockResolvedValue({ data: project, error: null })
            
            await act(async () => {
              await result.current.createProject({ name: projectName })
            })
            expect(insertSpy).toHaveBeenLastCalledWith(profile.id, `Project "${projectName}" was created`, 'project')
          }

          // 2. editProject
          {
            setupLoggedInUser(profile, [project], [], [])
            const { result } = renderHook(() => useContext(AppContext), { wrapper: AppProvider })
            await act(async () => { await new Promise(resolve => setTimeout(resolve, 0)) })
            vi.mocked(projectService.updateProject).mockResolvedValue({ data: project, error: null })
            
            await act(async () => {
              await result.current.editProject(project.id, { name: projectName })
            })
            expect(insertSpy).toHaveBeenLastCalledWith(profile.id, `Project "${projectName}" details updated`, 'project')
          }

          // 3. deleteProject
          {
            setupLoggedInUser(profile, [project], [], [])
            const { result } = renderHook(() => useContext(AppContext), { wrapper: AppProvider })
            await act(async () => { await new Promise(resolve => setTimeout(resolve, 0)) })
            vi.mocked(projectService.deleteProject).mockResolvedValue({ error: null })
            
            await act(async () => {
              await result.current.deleteProject(project.id)
            })
            expect(insertSpy).toHaveBeenLastCalledWith(profile.id, `Project "${projectName}" was deleted`, 'project')
          }

          // 4. createTask
          {
            setupLoggedInUser(profile, [project], [], [])
            const { result } = renderHook(() => useContext(AppContext), { wrapper: AppProvider })
            await act(async () => { await new Promise(resolve => setTimeout(resolve, 0)) })
            vi.mocked(taskService.createTask).mockResolvedValue({ data: task, error: null })
            
            await act(async () => {
              await result.current.createTask({ name: taskName, project_id: project.id })
            })
            expect(insertSpy).toHaveBeenLastCalledWith(profile.id, `Task "${taskName}" added to project "${projectName}"`, 'task')
          }

          // 5. editTask
          {
            setupLoggedInUser(profile, [project], [task], [])
            const { result } = renderHook(() => useContext(AppContext), { wrapper: AppProvider })
            await act(async () => { await new Promise(resolve => setTimeout(resolve, 0)) })
            vi.mocked(taskService.updateTask).mockResolvedValue({ data: task, error: null })
            
            await act(async () => {
              await result.current.editTask(task.id, { name: taskName })
            })
            expect(insertSpy).toHaveBeenLastCalledWith(profile.id, `Task "${taskName}" details updated`, 'task')
          }

          // 6. deleteTask
          {
            setupLoggedInUser(profile, [project], [task], [])
            const { result } = renderHook(() => useContext(AppContext), { wrapper: AppProvider })
            await act(async () => { await new Promise(resolve => setTimeout(resolve, 0)) })
            vi.mocked(taskService.deleteTask).mockResolvedValue({ error: null })
            
            await act(async () => {
              await result.current.deleteTask(task.id)
            })
            expect(insertSpy).toHaveBeenLastCalledWith(profile.id, `Task "${taskName}" was deleted`, 'task')
          }

          // 7. moveTask
          {
            setupLoggedInUser(profile, [project], [task], [])
            const { result } = renderHook(() => useContext(AppContext), { wrapper: AppProvider })
            await act(async () => { await new Promise(resolve => setTimeout(resolve, 0)) })
            vi.mocked(taskService.moveTask).mockResolvedValue({ error: null })
            
            const targetStatus = task.status === newStatus 
              ? (task.status === 'Completed' ? 'Pending' : 'Completed') 
              : newStatus

            await act(async () => {
              await result.current.moveTask(task.id, targetStatus)
            })
            expect(insertSpy).toHaveBeenLastCalledWith(profile.id, `Task "${taskName}" moved to ${targetStatus}`, 'status')
          }
        }
      ),
      { numRuns: 20 }
    )
  })
})
