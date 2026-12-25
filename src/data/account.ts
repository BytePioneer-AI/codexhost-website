import type { Locale } from './i18n';

const envBaseUrl = (
  import.meta as unknown as { env?: Record<string, string | undefined> }
).env?.VITE_ACCOUNT_BASE_URL;

export const ACCOUNT_BASE_URL = (envBaseUrl || 'https://account.chost.dev').replace(/\/+$/, '');

export interface WebAccountUser {
  id: string;
  displayName: string;
  email: string | null;
  avatarUrl: string | null;
  tier: string;
  providers: string[];
  createdAt: number;
}

export interface WebAccountDevice {
  kind: 'device' | 'session';
  deviceId: string | null;
  sessionId: string | null;
  name: string;
  platform: string;
  appVersion: string | null;
  lastActiveAt: number;
  online: boolean;
}

export interface WebSyncObject {
  key: string;
  sizeBytes: number;
  updatedAt: number;
}

export interface WebSessionResponse {
  ok: boolean;
  authenticated: boolean;
  disabled?: boolean;
  user?: WebAccountUser;
  isAdmin?: boolean;
  csrfToken?: string;
}

export interface WebAccountResponse {
  ok: boolean;
  user: WebAccountUser;
  isAdmin: boolean;
  csrfToken: string;
  devices: WebAccountDevice[];
  syncObjects: WebSyncObject[];
  serverNowMs: number;
}

export interface WebSessionState {
  status: 'loading' | 'signed-out' | 'signed-in';
  user: WebAccountUser | null;
  isAdmin: boolean;
  csrfToken: string;
}

export function buildAccountLoginUrl(locale: Locale): string {
  return `${ACCOUNT_BASE_URL}/login?lang=${locale}`;
}

export function buildAuthorizeDeviceUrl(locale: Locale): string {
  return `${ACCOUNT_BASE_URL}/device?lang=${locale}`;
}

export function getAdminConsoleUrl(): string {
  return `${ACCOUNT_BASE_URL}/admin`;
}

export function computeUserInitials(displayName?: string | null, email?: string | null): string {
  const src = (displayName || email || 'C').trim();
  const parts = src.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0] || ''}${parts[1][0] || ''}`.toUpperCase();
  }
  return src.slice(0, 2).toUpperCase();
}

export async function fetchWebSession(): Promise<WebSessionResponse> {
  const res = await fetch(`${ACCOUNT_BASE_URL}/v1/web/session`, {
    method: 'GET',
    credentials: 'include',
    cache: 'no-store',
  });
  if (!res.ok) {
    return { ok: false, authenticated: false };
  }
  return (await res.json()) as WebSessionResponse;
}

export async function fetchWebAccount(): Promise<
  | { status: 'ok'; data: WebAccountResponse }
  | { status: 'unauthorized' }
  | { status: 'disabled' }
  | { status: 'error'; message: string }
> {
  try {
    const res = await fetch(`${ACCOUNT_BASE_URL}/v1/web/account`, {
      method: 'GET',
      credentials: 'include',
      cache: 'no-store',
    });
    if (res.status === 401) return { status: 'unauthorized' };
    if (res.status === 403) return { status: 'disabled' };
    if (!res.ok) return { status: 'error', message: `HTTP ${res.status}` };
    const data = (await res.json()) as WebAccountResponse;
    return { status: 'ok', data };
  } catch (err) {
    return { status: 'error', message: err instanceof Error ? err.message : 'Network error' };
  }
}

async function postWebAction(
  path: string,
  csrfToken: string,
  body?: Record<string, unknown>,
): Promise<{ ok: boolean; error?: string }> {
  const headers: Record<string, string> = {
    'x-csrf-token': csrfToken,
  };
  if (body) {
    headers['content-type'] = 'application/json';
  }
  const res = await fetch(`${ACCOUNT_BASE_URL}${path}`, {
    method: 'POST',
    credentials: 'include',
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });
  const payload = (await res.json().catch(() => ({}))) as { ok?: boolean; error?: string };
  if (!res.ok) {
    return { ok: false, error: payload.error || `HTTP ${res.status}` };
  }
  return { ok: true };
}

export function revokeWebDevice(
  csrfToken: string,
  target: { deviceId?: string | null; sessionId?: string | null },
) {
  return postWebAction('/v1/web/devices/revoke', csrfToken, {
    deviceId: target.deviceId || undefined,
    sessionId: target.sessionId || undefined,
  });
}

export function logoutWebAccount(csrfToken: string) {
  return postWebAction('/v1/web/logout', csrfToken);
}

export function logoutAllWebDevices(csrfToken: string) {
  return postWebAction('/v1/web/logout-all', csrfToken);
}

export function deleteWebAccount(csrfToken: string) {
  return postWebAction('/v1/web/delete', csrfToken);
}
