import { createContext, useState, useEffect, useCallback, useRef } from 'react';
import * as authService from '../services/authService';
import * as projectService from '../services/projectService';
import * as taskService from '../services/taskService';
import * as activityService from '../services/activityService';

// eslint-disable-next-line react-refresh/only-export-components
export const AppContext = createContext();

// ── Session duration helpers ───────────────────────────────────────────────
// Each day's accumulated minutes are stored under:
//   pf_session_<userId>_<YYYY-MM-DD>  (number, in minutes)
// The current login start time is stored under:
//   pf_session_<userId>_start          (ISO string)

const sessionKey   = (uid, date) => `pf_session_${uid}_${date}`;
const sessionStart = (uid)       => `pf_session_${uid}_start`;

/** Returns YYYY-MM-DD string for a Date object (local time). */
const toDateStr = (d) => {
  const yyyy = d.getFullYear();
  const mm   = String(d.getMonth() + 1).padStart(2, '0');
  const dd   = String(d.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
};

/** Flush elapsed minutes from startTime until now into per-day buckets. */
const flushSession = (uid, startISO) => {
  if (!uid || !startISO) return;
  const start  = new Date(startISO);
  const end    = new Date();
  const elapsedMs = end - start;
  if (elapsedMs <= 0) return;

  // Split across midnight boundaries (handles sessions that cross days)
  let cursor = new Date(start);
  let remaining = elapsedMs;

  while (remaining > 0 && cursor < end) {
    const dayStr     = toDateStr(cursor);
    const midnight   = new Date(cursor);
    midnight.setHours(24, 0, 0, 0);
    const chunkEnd  = midnight < end ? midnight : end;
    const chunkMs   = chunkEnd - cursor;
    const chunkMins = chunkMs / 60000;

    const key  = sessionKey(uid, dayStr);
    const prev = parseFloat(localStorage.getItem(key) || '0');
    localStorage.setItem(key, String(prev + chunkMins));

    remaining -= chunkMs;
    cursor = chunkEnd;
  }

  // Remove the start key so we don't double-count
  localStorage.removeItem(sessionStart(uid));
};

/** Read Mon-Sun minutes for the current ISO week. */
const getWeeklySessionData = (uid) => {
  const now        = new Date();
  const dayOfWeek  = now.getDay(); // 0=Sun
  const diffToMon  = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;
  const monday     = new Date(now);
  monday.setHours(0, 0, 0, 0);
  monday.setDate(now.getDate() + diffToMon);
  const todayIdx   = dayOfWeek === 0 ? 6 : dayOfWeek - 1;

  const labels = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  return labels.map((label, idx) => {
    const day    = new Date(monday);
    day.setDate(monday.getDate() + idx);
    const mins   = parseFloat(localStorage.getItem(sessionKey(uid, toDateStr(day))) || '0');
    return { label, value: Math.round(mins), isToday: idx === todayIdx };
  });
};

export const AppProvider = ({ children }) => {
  // Auth state
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);

  // Data collections
  const [projects, setProjects] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [activities, setActivities] = useState([]);

  // Loading flags
  const [projectsLoading, setProjectsLoading] = useState(false);
  const [tasksLoading, setTasksLoading] = useState(false);
  const [projectMutating, setProjectMutating] = useState(false);
  const [profileLoading, setProfileLoading] = useState(false);
  const [passwordLoading, setPasswordLoading] = useState(false);

  // Error state
  const [error, setError] = useState(null);

  // Email confirmation state (shown after sign-up when email verify is required)
  const [emailConfirmationSent, setEmailConfirmationSent] = useState(false);
  const [pendingEmail, setPendingEmail] = useState('');

  // UI state
  const [darkMode, setDarkMode] = useState(() => {
    const savedMode = localStorage.getItem('pf_darkmode');
    return savedMode === 'true';
  });

  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState('dashboard');
  const [selectedProjectId, setSelectedProjectId] = useState(null);

  // Session duration tracking
  const [weeklySessionData, setWeeklySessionData] = useState([]);
  const userIdRef = useRef(null); // always up-to-date uid for event handlers

  /** Refresh the weekly session chart data from localStorage. */
  const refreshSessionData = useCallback((uid) => {
    setWeeklySessionData(getWeeklySessionData(uid));
  }, []);

  // Dark mode persistence (pf_darkmode only — by design)
  useEffect(() => {
    localStorage.setItem('pf_darkmode', darkMode);
    if (darkMode) {
      document.documentElement.classList.add('dark');
      document.documentElement.classList.remove('light');
    } else {
      document.documentElement.classList.add('light');
      document.documentElement.classList.remove('dark');
    }
  }, [darkMode]);

  /**
   * Load all user data (projects, tasks, activities) for a given userId.
   * @param {string} userId
   */
  const loadUserData = useCallback(async (userId) => {
    // Step 1: Fetch projects
    setProjectsLoading(true);
    setError(null);

    let fetchedProjects = [];
    const { data: projectsData, error: projectsError } = await projectService.fetchProjects(userId);

    if (projectsError) {
      setError(projectsError.message);
      setProjects([]);
      setProjectsLoading(false);
    } else {
      fetchedProjects = projectsData ?? [];
      setProjects(fetchedProjects);
      setProjectsLoading(false);
    }

    // Step 2: Fetch tasks using project IDs from step 1
    setTasksLoading(true);
    const projectIds = fetchedProjects.map(p => p.id);
    const { data: tasksData, error: tasksError } = await taskService.fetchTasks(projectIds);

    if (tasksError) {
      setError(tasksError.message);
      setTasks([]);
      setTasksLoading(false);
    } else {
      setTasks(tasksData ?? []);
      setTasksLoading(false);
    }

    // Step 3: Fetch activities
    const { data: activitiesData, error: activitiesError } = await activityService.fetchActivities(userId);

    if (activitiesError) {
      setError(activitiesError.message);
      setActivities([]);
    } else {
      setActivities(activitiesData ?? []);
    }
  }, []);

  // On mount: check for existing session and subscribe to auth state changes
  useEffect(() => {
    let isMounted = true;

    async function initSession() {
      try {
        const { data, error: sessionError } = await authService.getSession();

        if (sessionError || !data?.session) {
          return;
        }

        const session = data.session;
        const { data: profile, error: profileError } = await authService.fetchProfile(session.user.id);

        if (!isMounted) return;

        if (!profileError && profile) {
          setUser({ id: profile.id, name: profile.name, email: profile.email });
          await loadUserData(profile.id);

          // Start a new session timer if one isn't already running
          const uid = profile.id;
          userIdRef.current = uid;
          if (!localStorage.getItem(sessionStart(uid))) {
            localStorage.setItem(sessionStart(uid), new Date().toISOString());
          }
          refreshSessionData(uid);
        }
      } finally {
        if (isMounted) {
          setAuthLoading(false);
        }
      }
    }

    initSession();

    // Subscribe to auth state changes
    const { data: { subscription } } = authService.onAuthStateChange((event) => {
      if (event === 'SIGNED_OUT') {
        setUser(null);
        setProjects([]);
        setTasks([]);
        setActivities([]);
        setWeeklySessionData([]);
        userIdRef.current = null;
      }
    });

    return () => {
      isMounted = false;
      subscription?.unsubscribe();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Flush & refresh session duration when the tab becomes hidden or the page unloads
  useEffect(() => {
    const handleVisibilityChange = () => {
      const uid = userIdRef.current;
      if (!uid) return;
      if (document.visibilityState === 'hidden') {
        // Flush current session chunk to localStorage
        flushSession(uid, localStorage.getItem(sessionStart(uid)));
        refreshSessionData(uid);
      } else {
        // Tab is visible again — start a new timer
        localStorage.setItem(sessionStart(uid), new Date().toISOString());
      }
    };

    const handleBeforeUnload = () => {
      const uid = userIdRef.current;
      if (uid) flushSession(uid, localStorage.getItem(sessionStart(uid)));
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('beforeunload', handleBeforeUnload);

    // Refresh chart every 60 seconds while tab is active
    const interval = setInterval(() => {
      const uid = userIdRef.current;
      if (uid) refreshSessionData(uid);
    }, 60000);

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('beforeunload', handleBeforeUnload);
      clearInterval(interval);
    };
  }, [refreshSessionData]);

  /**
   * Map raw Supabase sign-in errors into clear, user-facing messages.
   * @param {string} raw - The raw error message from Supabase.
   * @returns {string} A clean, professional message.
   */
  const friendlyLoginError = (raw) => {
    if (!raw) return 'Login failed. Please try again.';
    const msg = raw.toLowerCase();
    if (
      msg.includes('invalid login credentials') ||
      msg.includes('invalid credentials') ||
      msg.includes('wrong password')
    ) {
      return 'Incorrect email or password. If you just signed up, please confirm your email first — or go to Supabase Dashboard → Authentication → Users and manually confirm your account.';
    }
    if (msg.includes('email not confirmed') || msg.includes('email confirmation')) {
      return 'Your email address has not been confirmed yet. Please check your inbox or contact your administrator to confirm your account.';
    }
    if (msg.includes('too many requests') || msg.includes('rate limit')) {
      return 'Too many login attempts. Please wait a few minutes and try again.';
    }
    if (msg.includes('network') || msg.includes('fetch')) {
      return 'Network error. Please check your connection and try again.';
    }
    return raw;
  };

  /**
   * Sign in with email and password.
   * @param {string} email
   * @param {string} password
   */
  const login = async (email, password) => {
    setError(null);
    setAuthLoading(true);
    try {
      const { data, error: signInError } = await authService.signIn(email, password);

      if (signInError) {
        setError(friendlyLoginError(signInError.message));
        return;
      }

      // Sanity check — if Supabase returned a user but no session,
      // the account exists but email is unconfirmed.
      if (!data?.session) {
        setError('Your account email is not confirmed. Please check your inbox or go to Supabase Dashboard → Authentication → Users and confirm your account manually.');
        return;
      }

      const { data: profile, error: profileError } = await authService.fetchProfile(data.user.id);

      if (profileError) {
        setError(profileError.message);
        return;
      }

      setUser({ id: profile.id, name: profile.name, email: profile.email });
      await loadUserData(profile.id);

      // Start session timer
      const uid = profile.id;
      userIdRef.current = uid;
      localStorage.setItem(sessionStart(uid), new Date().toISOString());
      refreshSessionData(uid);
    } finally {
      setAuthLoading(false);
    }
  };

  /**
   * Register a new account.
   * Handles both cases:
   *   1. Email confirmation required: Supabase returns user but no session.
   *      We show a professional confirmation prompt.
   *   2. Auto sign-in: A full session is immediately available.
   *      We fetch/create the profile and load user data.
   * @param {string} name
   * @param {string} email
   * @param {string} password
   */
  const register = async (name, email, password) => {
    setError(null);
    setAuthLoading(true);
    try {
      const { data, error: signUpError } = await authService.signUp(email, password, name);

      if (signUpError) {
        setError(signUpError.message);
        return;
      }

      const session = data?.session;

      if (!session) {
        // Email confirmation is required — no session yet.
        // Show a professional "check your email" message.
        setPendingEmail(email);
        setEmailConfirmationSent(true);
        return;
      }

      // Session is available — fetch or create profile, then load data.
      const { data: profile, error: profileError } = await authService.fetchProfile(data.user.id);

      if (profileError) {
        setError(profileError.message);
        return;
      }

      setUser({ id: profile.id, name: profile.name, email: profile.email });
      await loadUserData(profile.id);
    } finally {
      setAuthLoading(false);
    }
  };

  /**
   * Sign out the current user and clear all in-memory state.
   * Flushes the current session duration before clearing state.
   */
  const logout = async () => {
    // Flush session duration before clearing user
    const uid = userIdRef.current;
    if (uid) {
      flushSession(uid, localStorage.getItem(sessionStart(uid)));
    }
    await authService.signOut();
    setUser(null);
    setProjects([]);
    setTasks([]);
    setActivities([]);
    setWeeklySessionData([]);
    setActiveTab('dashboard');
    setSelectedProjectId(null);
    setEmailConfirmationSent(false);
    setPendingEmail('');
    userIdRef.current = null;
  };

  // ── Project CRUD (stubs — fully implemented in Task 10) ──────────────────

  const createProject = async (projectData) => {
    setError(null);
    setProjectMutating(true);
    try {
      const { data: newProject, error: createError } = await projectService.createProject(user.id, projectData);
      if (createError) {
        setError(createError.message);
        return;
      }
      setProjects(prev => [newProject, ...prev]);
      const { data: newActivity } = await activityService.insertActivity(
        user.id,
        `Project "${newProject.name}" was created`,
        'project'
      );
      if (newActivity) setActivities(prev => [newActivity, ...prev]);
    } finally {
      setProjectMutating(false);
    }
  };

  const editProject = async (projectId, projectData) => {
    setError(null);
    const { data: updatedProject, error: updateError } = await projectService.updateProject(projectId, projectData);
    if (updateError) {
      setError(updateError.message);
      return;
    }
    setProjects(prev => prev.map(p => (p.id === projectId ? updatedProject : p)));
    const { data: newActivity } = await activityService.insertActivity(
      user.id,
      `Project "${updatedProject.name}" details updated`,
      'project'
    );
    if (newActivity) setActivities(prev => [newActivity, ...prev]);
  };

  const deleteProject = async (projectId) => {
    setError(null);
    const projToDelete = projects.find(p => p.id === projectId);
    const { error: deleteError } = await projectService.deleteProject(projectId);
    if (deleteError) {
      setError(deleteError.message);
      return;
    }
    setProjects(prev => prev.filter(p => p.id !== projectId));
    setTasks(prev => prev.filter(t => t.project_id !== projectId));
    if (selectedProjectId === projectId) {
      setSelectedProjectId(null);
      setActiveTab('projects');
    }
    if (projToDelete) {
      const { data: newActivity } = await activityService.insertActivity(
        user.id,
        `Project "${projToDelete.name}" was deleted`,
        'project'
      );
      if (newActivity) setActivities(prev => [newActivity, ...prev]);
    }
  };

  // ── Task CRUD (stubs — fully implemented in Task 10) ─────────────────────

  const createTask = async (taskData) => {
    setError(null);
    const { data: newTask, error: createError } = await taskService.createTask(taskData);
    if (createError) {
      setError(createError.message);
      return;
    }
    setTasks(prev => [newTask, ...prev]);
    // Support both snake_case and camelCase project ID keys
    const pid = taskData.projectId || taskData.project_id;
    const proj = projects.find(p => p.id === pid);
    const { data: newActivity } = await activityService.insertActivity(
      user.id,
      `Task "${newTask.name}" added to project "${proj?.name || ''}"`,
      'task'
    );
    if (newActivity) setActivities(prev => [newActivity, ...prev]);
  };

  const editTask = async (taskId, taskData) => {
    setError(null);
    const { data: updatedTask, error: updateError } = await taskService.updateTask(taskId, taskData);
    if (updateError) {
      setError(updateError.message);
      return;
    }
    setTasks(prev => prev.map(t => (t.id === taskId ? updatedTask : t)));
    const { data: newActivity } = await activityService.insertActivity(
      user.id,
      `Task "${updatedTask.name}" details updated`,
      'task'
    );
    if (newActivity) setActivities(prev => [newActivity, ...prev]);
  };

  const moveTask = async (taskId, newStatus) => {
    setError(null);
    const previousTask = tasks.find(t => t.id === taskId);
    const previousStatus = previousTask?.status;

    // Optimistic update
    setTasks(prev => prev.map(t => (t.id === taskId ? { ...t, status: newStatus } : t)));

    const { error: moveError } = await taskService.moveTask(taskId, newStatus);
    if (moveError) {
      // Revert on failure
      setTasks(prev => prev.map(t => (t.id === taskId ? { ...t, status: previousStatus } : t)));
      setError(moveError.message);
      return;
    }

    const { data: newActivity } = await activityService.insertActivity(
      user.id,
      `Task "${previousTask?.name}" moved to ${newStatus}`,
      'status'
    );
    if (newActivity) setActivities(prev => [newActivity, ...prev]);
  };

  const deleteTask = async (taskId) => {
    setError(null);
    const taskToDelete = tasks.find(t => t.id === taskId);
    const { error: deleteError } = await taskService.deleteTask(taskId);
    if (deleteError) {
      setError(deleteError.message);
      return;
    }
    setTasks(prev => prev.filter(t => t.id !== taskId));
    if (taskToDelete) {
      const { data: newActivity } = await activityService.insertActivity(
        user.id,
        `Task "${taskToDelete.name}" was deleted`,
        'task'
      );
      if (newActivity) setActivities(prev => [newActivity, ...prev]);
    }
  };

  // ── Profile & password (stubs — fully implemented in Task 10) ────────────

  const updateProfile = async (name, email) => {
    setError(null);
    setProfileLoading(true);
    try {
      const { data: updatedProfile, error: updateError } = await authService.updateProfile(user.id, name, email);
      if (updateError) {
        setError(updateError.message);
        return;
      }
      setUser(prev => ({ ...prev, name: updatedProfile.name, email: updatedProfile.email }));
    } finally {
      setProfileLoading(false);
    }
  };

  const changePassword = async (newPassword) => {
    setError(null);
    setPasswordLoading(true);
    try {
      const { error: pwError } = await authService.changePassword(newPassword);
      if (pwError) {
        setError(pwError.message);
        return { success: false };
      }
      return { success: true };
    } finally {
      setPasswordLoading(false);
    }
  };

  return (
    <AppContext.Provider value={{
      // Auth
      user,
      authLoading,
      emailConfirmationSent,
      pendingEmail,
      setEmailConfirmationSent,

      // Data
      projects,
      tasks,
      activities,

      // Loading flags
      projectsLoading,
      tasksLoading,
      projectMutating,
      profileLoading,
      passwordLoading,

      // Error
      error,

      // UI
      darkMode,
      searchQuery,
      activeTab,
      selectedProjectId,

      // Session analytics
      weeklySessionData,

      // UI setters
      setDarkMode,
      setSearchQuery,
      setActiveTab,
      setSelectedProjectId,

      // Auth actions
      login,
      register,
      logout,

      // Profile actions
      updateProfile,
      changePassword,

      // Project actions
      createProject,
      editProject,
      deleteProject,

      // Task actions
      createTask,
      editTask,
      moveTask,
      deleteTask,
    }}>
      {children}
    </AppContext.Provider>
  );
};
