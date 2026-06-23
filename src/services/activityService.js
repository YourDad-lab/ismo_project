/* eslint-disable no-unused-vars */
import { getAuthHeaders } from './authService'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

/**
 * Fetch the 20 most recent activities for the logged-in user via Express API, ordered by creation date descending.
 * @param {string} userId
 * @returns {Promise<{ data: import('../types').Activity[] | null, error: object | null }>}
 */
export async function fetchActivities(_userId) {
  try {
    const res = await fetch(`${API_URL}/activities`, {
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
 * Insert a new activity for a given user via Express API.
 * @param {string} _userId
 * @param {string} message
 * @param {string} type
 * @returns {Promise<{ data: import('../types').Activity | null, error: object | null }>}
 */
export async function insertActivity(_userId, message, type) {
  try {
    const res = await fetch(`${API_URL}/activities`, {
      method: 'POST',
      headers: await getAuthHeaders(),
      body: JSON.stringify({ message, type })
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
