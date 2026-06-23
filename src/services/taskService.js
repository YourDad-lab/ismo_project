import { getAuthHeaders } from './authService'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

/**
 * Fetch all tasks for the given project IDs via Express API.
 * @param {string[]} projectIds
 * @returns {Promise<{ data: import('../types').Task[] | null, error: object | null }>}
 */
export async function fetchTasks(projectIds) {
  if (projectIds.length === 0) {
    return { data: [], error: null }
  }

  try {
    const res = await fetch(`${API_URL}/tasks`, {
      headers: await getAuthHeaders()
    });
    if (!res.ok) {
      const errorText = await res.text();
      return { data: null, error: new Error(errorText) };
    }
    const data = await res.json();
    return { data, error: null };
  } catch (error) {
    return { data: null, error };
  }
}

/**
 * Create a new task via Express API.
 * @param {object} taskData - Fields to insert (projectId, name, description, priority, status, etc.)
 * @returns {Promise<{ data: import('../types').Task | null, error: object | null }>}
 */
export async function createTask(taskData) {
  try {
    const res = await fetch(`${API_URL}/tasks`, {
      method: 'POST',
      headers: await getAuthHeaders(),
      body: JSON.stringify(taskData)
    });
    if (!res.ok) {
      const errorText = await res.text();
      return { data: null, error: new Error(errorText) };
    }
    const data = await res.json();
    return { data, error: null };
  } catch (error) {
    return { data: null, error };
  }
}

/**
 * Update an existing task by ID via Express API.
 * @param {string} taskId
 * @param {object} taskData - Fields to update
 * @returns {Promise<{ data: import('../types').Task | null, error: object | null }>}
 */
export async function updateTask(taskId, taskData) {
  try {
    const res = await fetch(`${API_URL}/tasks/${taskId}`, {
      method: 'PUT',
      headers: await getAuthHeaders(),
      body: JSON.stringify(taskData)
    });
    if (!res.ok) {
      const errorText = await res.text();
      return { data: null, error: new Error(errorText) };
    }
    const data = await res.json();
    return { data, error: null };
  } catch (error) {
    return { data: null, error };
  }
}

/**
 * Move a task to a new status (status-only update) via Express API.
 * @param {string} taskId
 * @param {string} newStatus
 * @returns {Promise<{ error: object | null }>}
 */
export async function moveTask(taskId, newStatus) {
  try {
    const res = await fetch(`${API_URL}/tasks/${taskId}`, {
      method: 'PUT',
      headers: await getAuthHeaders(),
      body: JSON.stringify({ status: newStatus })
    });
    if (!res.ok) {
      const errorText = await res.text();
      return { error: new Error(errorText) };
    }
    return { error: null };
  } catch (error) {
    return { error };
  }
}

/**
 * Delete a task by ID via Express API.
 * @param {string} taskId
 * @returns {Promise<{ error: object | null }>}
 */
export async function deleteTask(taskId) {
  try {
    const res = await fetch(`${API_URL}/tasks/${taskId}`, {
      method: 'DELETE',
      headers: await getAuthHeaders()
    });
    if (!res.ok) {
      const errorText = await res.text();
      return { error: new Error(errorText) };
    }
    return { error: null };
  } catch (error) {
    return { error };
  }
}
