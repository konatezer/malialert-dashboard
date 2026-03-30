import { adminFetch, setAdminToken, setRefreshToken } from './api';

type TokenResponse = {
  access_token: string;
  refresh_token: string;
  token_type: string;
};

export async function adminLogin(email: string, password: string): Promise<void> {
  const res = await adminFetch<TokenResponse>('/api/v1/auth/admin/login', {
    method: 'POST',
    body: { email, password },
    noRedirect: true,
  });
  setAdminToken(res.access_token);
  setRefreshToken(res.refresh_token);
}

export function adminLogout() {
  setAdminToken(null);
  setRefreshToken(null);
  window.location.href = '/login';
}

export function isAdminAuthenticated(): boolean {
  if (typeof window === 'undefined') return false;
  return !!localStorage.getItem('admin_token');
}
