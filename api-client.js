/**
 * SIMMATHS Website -> Decoupled Backend API Client
 * Connects the marketing site to the independent Portal/Admin SQLite API.
 */
import { API_ENDPOINTS } from './config.js';

export async function fetchPublicSummary() {
  try {
    const res = await fetch(API_ENDPOINTS.publicSummary, {
      method: 'GET',
      headers: { Accept: 'application/json' },
    });
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  }
}

export async function submitPublicEnrollment(payload) {
  try {
    const res = await fetch(API_ENDPOINTS.enrollments, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify(payload),
    });
    if (!res.ok) return { success: false };
    return await res.json();
  } catch {
    return { success: false };
  }
}
