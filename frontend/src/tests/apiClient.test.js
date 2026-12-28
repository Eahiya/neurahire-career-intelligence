import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';

vi.mock('react-hot-toast', () => ({ toast: { error: vi.fn(), success: vi.fn() } }));

import { toast } from 'react-hot-toast';
import { authFetch, getFreshAccessToken } from '../utils/apiClient';

const REFRESH = /\/api\/auth\/refresh$/;

/** A JWT-shaped token whose payload carries the given exp (seconds since epoch). */
function jwt(exp) {
  const b64 = (o) => btoa(JSON.stringify(o)).replace(/=+$/, '');
  return `${b64({ alg: 'HS256' })}.${b64({ exp })}.sig`;
}

function storeUser(user) {
  localStorage.setItem('neura_user', JSON.stringify(user));
}

function storedUser() {
  return JSON.parse(localStorage.getItem('neura_user'));
}

function json(status, body) {
  const res = { ok: status >= 200 && status < 300, status, json: async () => body };
  res.clone = () => json(status, body);
  return res;
}

/**
 * Fake backend: the refresh endpoint issues `new-access`; any other request
 * succeeds only when it carries that token.
 */
function fakeBackend({ refreshStatus = 200 } = {}) {
  return vi.fn(async (url, options = {}) => {
    if (REFRESH.test(url)) {
      return refreshStatus === 200
        ? json(200, { token: 'new-access', refresh_token: 'new-refresh' })
        : json(refreshStatus, { detail: 'Invalid refresh token' });
    }
    const auth = options.headers?.Authorization;
    return auth === 'Bearer new-access' ? json(200, { ok: true }) : json(401, { detail: 'expired' });
  });
}

describe('authFetch token refresh', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.mocked(toast.error).mockClear();
    vi.spyOn(console, 'error').mockImplementation(() => {});
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('refreshes via /api/auth/refresh and retries with the new token', async () => {
    storeUser({ name: 'A', token: 'old-access', refresh_token: 'old-refresh' });
    globalThis.fetch = fakeBackend();

    const res = await authFetch('http://api/data', { headers: { Authorization: 'Bearer old-access' } });

    expect(res.status).toBe(200);
    const refreshCall = fetch.mock.calls.find(([url]) => REFRESH.test(url));
    expect(refreshCall).toBeTruthy();
    expect(refreshCall[1].body).toBe('refresh_token=old-refresh');
    // The rotated pair is persisted and the rest of the user record is kept.
    expect(storedUser()).toEqual({ name: 'A', token: 'new-access', refresh_token: 'new-refresh' });
  });

  it('shares one refresh between concurrent 401s', async () => {
    storeUser({ token: 'old-access', refresh_token: 'old-refresh' });
    globalThis.fetch = fakeBackend();

    const [a, b] = await Promise.all([
      authFetch('http://api/a', { headers: { Authorization: 'Bearer old-access' } }),
      authFetch('http://api/b', { headers: { Authorization: 'Bearer old-access' } }),
    ]);

    expect(a.status).toBe(200);
    expect(b.status).toBe(200);
    expect(fetch.mock.calls.filter(([url]) => REFRESH.test(url))).toHaveLength(1);
  });

  it('logs the user out when the refresh is rejected', async () => {
    storeUser({ token: 'old-access', refresh_token: 'revoked' });
    globalThis.fetch = fakeBackend({ refreshStatus: 401 });

    const res = await authFetch('http://api/data', { headers: { Authorization: 'Bearer old-access' } });

    expect(res.status).toBe(401);
    expect(localStorage.getItem('neura_user')).toBeNull();
    expect(toast.error).toHaveBeenCalledWith(expect.stringMatching(/session expired/i), expect.anything());
  });

  it('shows a rate-limit message on 429 without logging out', async () => {
    storeUser({ token: 'access', refresh_token: 'refresh' });
    globalThis.fetch = vi.fn(async () => json(429, { detail: 'Too many requests' }));

    const res = await authFetch('http://api/data');

    expect(res.status).toBe(429);
    expect(storedUser().token).toBe('access');
    expect(toast.error).toHaveBeenCalledWith(expect.stringMatching(/too quickly/i), expect.anything());
  });

  it('shows the reason when the daily AI limit is reached', async () => {
    storeUser({ token: 'access', refresh_token: 'refresh' });
    const reason = "You've reached today's AI limit. It resets at midnight Pacific time.";
    globalThis.fetch = vi.fn(async () => json(429, { detail: reason }));

    const res = await authFetch('http://api/data');

    expect(res.status).toBe(429);
    expect(toast.error).toHaveBeenCalledWith(reason, expect.anything());
    // The caller can still read the body.
    expect((await res.json()).detail).toBe(reason);
  });

  it('explains an out-of-credits 402', async () => {
    storeUser({ token: 'access', refresh_token: 'refresh' });
    const message = "You've used all your AI credits for this month. Upgrade for more.";
    globalThis.fetch = vi.fn(async () => json(402, { detail: { error: 'insufficient_credits', message } }));

    const res = await authFetch('http://api/data');

    expect(res.status).toBe(402);
    expect(toast.error).toHaveBeenCalledWith(message, expect.anything());
  });

  it('returns a 503-shaped response when the backend is unreachable', async () => {
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    globalThis.fetch = vi.fn(async () => { throw new TypeError('Failed to fetch'); });

    const res = await authFetch('http://api/data');

    expect(res.ok).toBe(false);
    expect(res.status).toBe(503);
  });
});

describe('getFreshAccessToken', () => {
  beforeEach(() => localStorage.clear());
  afterEach(() => vi.restoreAllMocks());

  it('returns the stored token when it is not about to expire', async () => {
    const token = jwt(Math.floor(Date.now() / 1000) + 3600);
    storeUser({ token, refresh_token: 'r' });
    globalThis.fetch = vi.fn();

    await expect(getFreshAccessToken()).resolves.toBe(token);
    expect(fetch).not.toHaveBeenCalled();
  });

  it('refreshes a token that is about to expire', async () => {
    storeUser({ token: jwt(Math.floor(Date.now() / 1000) + 10), refresh_token: 'r' });
    globalThis.fetch = fakeBackend();

    await expect(getFreshAccessToken()).resolves.toBe('new-access');
  });

  it('returns null when there is no session to renew', async () => {
    globalThis.fetch = vi.fn();
    await expect(getFreshAccessToken()).resolves.toBeNull();
    expect(fetch).not.toHaveBeenCalled();
  });
});
