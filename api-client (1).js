/**
 * SIMMATHS Decoupled Portal -> REST API Client
 * Communicates with separated backend endpoints (/api/auth/*, /api/portal/*, /api/admin/*).
 */

export function getAuthHeaders() {
  const token = localStorage.getItem('simmaths_auth_token') || '';
  const headers = { 'Content-Type': 'application/json', Accept: 'application/json' };
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
    headers['X-Portal-Token'] = token;
  }
  return headers;
}

export async function fetchPortalBootstrap() {
  try {
    const res = await fetch('/api/portal/bootstrap', {
      method: 'GET',
      headers: getAuthHeaders(),
    });
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  }
}

export async function persistPortalState(portalData) {
  try {
    const res = await fetch('/api/portal/state', {
      method: 'PUT',
      headers: getAuthHeaders(),
      body: JSON.stringify({ portalData }),
    });
    return res.ok;
  } catch {
    return false;
  }
}

export async function loginViaApi(role, identifier, password) {
  try {
    const res = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ role, identifier, password }),
    });
    const data = await res.json();
    return { status: res.status, data };
  } catch {
    return { status: 0, data: null };
  }
}

export async function logoutViaApi() {
  try {
    await fetch('/api/auth/logout', {
      method: 'POST',
      headers: getAuthHeaders(),
      body: '{}',
    });
  } catch {
    // non-fatal
  }
}

export async function fetchWebsiteLeads() {
  try {
    const res = await fetch('/api/admin/enrollments', {
      method: 'GET',
      headers: getAuthHeaders(),
    });
    if (!res.ok) return [];
    const data = await res.json();
    return Array.isArray(data.enrollments) ? data.enrollments : [];
  } catch {
    return [];
  }
}

export async function updateWebsiteLeadStatus(id, status) {
  try {
    const res = await fetch('/api/admin/enrollments/status', {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify({ id, status }),
    });
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  }
}

export async function convertWebsiteLeadToStudent(id, batchId) {
  try {
    const res = await fetch('/api/admin/enrollments/convert', {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify({ id, batchId }),
    });
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  }
}

export async function triggerServerDispatcher() {
  try {
    const res = await fetch('/api/admin/trigger-dispatcher', {
      method: 'POST',
      headers: getAuthHeaders(),
      body: '{}',
    });
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  }
}
