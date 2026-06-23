/* eslint-disable no-unused-vars */
import { getAuthHeaders } from './authService'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

/**
 * Fetch all projects for the logged-in user via Express API, ordered by creation date descending.
 * @param {string} userId
 * @returns {Promise<{ data: import('../types').Project[] | null, error: object | null }>}
 */
export async function fetchProjects(_userId) {
  try {
    const res = await fetch(`${API_URL}/projects`, {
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
 * Create a new project for a given user via Express API.
 * @param {string} _userId
 * @param {object} projectData - Fields to insert (name, description, status, etc.)
 * @returns {Promise<{ data: import('../types').Project | null, error: object | null }>}
 */
export async function createProject(_userId, projectData) {
  try {
    const res = await fetch(`${API_URL}/projects`, {
      method: 'POST',
      headers: await getAuthHeaders(),
      body: JSON.stringify(projectData)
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
 * Update an existing project by ID via Express API.
 * @param {string} projectId
 * @param {object} projectData - Fields to update
 * @returns {Promise<{ data: import('../types').Project | null, error: object | null }>}
 */
export async function updateProject(projectId, projectData) {
  try {
    const res = await fetch(`${API_URL}/projects/${projectId}`, {
      method: 'PUT',
      headers: await getAuthHeaders(),
      body: JSON.stringify(projectData)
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
 * Delete a project by ID via Express API.
 * @param {string} projectId
 * @returns {Promise<{ error: object | null }>}
 */
export async function deleteProject(projectId) {
  try {
    const res = await fetch(`${API_URL}/projects/${projectId}`, {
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
