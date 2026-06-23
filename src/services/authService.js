/* eslint-disable no-unused-vars */
import { supabase } from '../lib/supabaseClient'

/**
 * Sign up a new user.
 * Creates auth user, then updates the profiles row (created by the DB trigger)
 * with the provided name and email.
 * @param {string} email
 * @param {string} password
 * @param {string} name
 * @returns {Promise<{ data: { user, session } | null, error: object | null }>}
 */
export async function signUp(email, password, name) {
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: {
        name
      }
    }
  })

  return { data, error: error ?? null }
}

/**
 * Sign in an existing user with email and password.
 * @param {string} email
 * @param {string} password
 * @returns {Promise<{ data: { user, session } | null, error: object | null }>}
 */
export async function signIn(email, password) {
  const { data, error } = await supabase.auth.signInWithPassword({ email, password })
  return { data: error ? null : data, error: error ?? null }
}

/**
 * Sign out the current user.
 * @returns {Promise<{ error: object | null }>}
 */
export async function signOut() {
  const { error } = await supabase.auth.signOut()
  return { error: error ?? null }
}

/**
 * Retrieve the current session.
 * @returns {Promise<{ data: { session: object | null }, error: object | null }>}
 */
export async function getSession() {
  const { data, error } = await supabase.auth.getSession()
  return { data: { session: data?.session ?? null }, error: error ?? null }
}

/**
 * Subscribe to auth state changes.
 * @param {Function} callback - Called with (event, session) on each change
 * @returns {{ data: { subscription: object } }} Subscription object (call .unsubscribe() to clean up)
 */
export function onAuthStateChange(callback) {
  return supabase.auth.onAuthStateChange(callback)
}

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

/**
 * Retrieve authorization headers with the current Supabase session token.
 * @returns {Promise<object>} Headers object
 */
export async function getAuthHeaders() {
  const { data: { session } } = await supabase.auth.getSession();
  return {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${session?.access_token || ''}`
  };
}

/**
 * Update the user's profile name and email.
 * Updates the profiles table row via Express API and the Supabase auth user's email.
 * @param {string} userId
 * @param {string} name
 * @param {string} email
 * @returns {Promise<{ data: object | null, error: object | null }>}
 */
export async function updateProfile(_userId, name, email) {
  // Update auth email first
  const { error: authError } = await supabase.auth.updateUser({ email })
  if (authError) {
    return { data: null, error: authError }
  }

  try {
    const res = await fetch(`${API_URL}/profile`, {
      method: 'PUT',
      headers: await getAuthHeaders(),
      body: JSON.stringify({ name, email })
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
 * Change the current user's password.
 * @param {string} newPassword
 * @returns {Promise<{ data: object | null, error: object | null }>}
 */
export async function changePassword(newPassword) {
  const { data, error } = await supabase.auth.updateUser({ password: newPassword })
  return { data: error ? null : data, error: error ?? null }
}

/**
 * Fetch a single profile row by user ID via Express API.
 * @param {string} _userId
 * @returns {Promise<{ data: import('../types').Profile | null, error: object | null }>}
 */
export async function fetchProfile(_userId) {
  try {
    const res = await fetch(`${API_URL}/profile`, {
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
