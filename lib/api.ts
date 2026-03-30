const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

let adminToken: string | null = null;
let refreshToken: string | null = null;
let isRefreshing = false;

export function setAdminToken(token: string | null) {
  adminToken = token;
  if (typeof window !== 'undefined') {
    if (token) {
      localStorage.setItem('admin_token', token);
    } else {
      localStorage.removeItem('admin_token');
    }
  }
}

export function setRefreshToken(token: string | null) {
  refreshToken = token;
  if (typeof window !== 'undefined') {
    if (token) {
      localStorage.setItem('admin_refresh_token', token);
    } else {
      localStorage.removeItem('admin_refresh_token');
    }
  }
}

export function getAdminToken(): string | null {
  if (adminToken) return adminToken;
  if (typeof window !== 'undefined') {
    adminToken = localStorage.getItem('admin_token');
  }
  return adminToken;
}

function getRefreshToken(): string | null {
  if (refreshToken) return refreshToken;
  if (typeof window !== 'undefined') {
    refreshToken = localStorage.getItem('admin_refresh_token');
  }
  return refreshToken;
}

async function tryRefresh(): Promise<boolean> {
  const rt = getRefreshToken();
  if (!rt || isRefreshing) return false;

  isRefreshing = true;
  try {
    const res = await fetch(`${API_BASE}/api/v1/auth/refresh`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refresh_token: rt }),
    });

    if (!res.ok) return false;

    const data = await res.json();
    setAdminToken(data.access_token);
    setRefreshToken(data.refresh_token);
    return true;
  } catch {
    return false;
  } finally {
    isRefreshing = false;
  }
}

export async function adminFetch<T>(
  endpoint: string,
  options: { method?: string; body?: unknown; noRedirect?: boolean } = {}
): Promise<T> {
  const { method = 'GET', body, noRedirect = false } = options;
  const token = getAdminToken();

  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  if (token) headers['Authorization'] = `Bearer ${token}`;

  let res = await fetch(`${API_BASE}${endpoint}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
    cache: 'no-store',
  });

  // If 401, try refreshing the token and retry once
  if (res.status === 401) {
    const refreshed = await tryRefresh();
    if (refreshed) {
      const newToken = getAdminToken();
      if (newToken) headers['Authorization'] = `Bearer ${newToken}`;
      res = await fetch(`${API_BASE}${endpoint}`, {
        method,
        headers,
        body: body ? JSON.stringify(body) : undefined,
        cache: 'no-store',
      });
    }
  }

  if (res.status === 401 && !noRedirect) {
    setAdminToken(null);
    setRefreshToken(null);
    if (typeof window !== 'undefined') window.location.href = '/login';
    throw new Error('Unauthorized');
  }

  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: 'Error' }));
    throw new Error(err.detail || `HTTP ${res.status}`);
  }

  if (res.status === 204) return undefined as T;
  return res.json();
}
