import { describe, it, expect } from 'vitest';
import { apiErrorMessage } from '../utils/apiError';

const res = (body) => ({ json: async () => body });

describe('apiErrorMessage', () => {
  it('uses a string detail', async () => {
    expect(await apiErrorMessage(res({ detail: 'Role is required' }))).toBe('Role is required');
  });

  it('uses the message of an out-of-credits detail', async () => {
    const body = { detail: { error: 'insufficient_credits', message: "You've used all your AI credits for this month. Upgrade for more." } };
    expect(await apiErrorMessage(res(body))).toMatch(/AI credits/);
  });

  it('falls back when the body is not JSON', async () => {
    const bad = { json: async () => { throw new SyntaxError('x'); } };
    expect(await apiErrorMessage(bad, 'Rewrite failed.')).toBe('Rewrite failed.');
  });
});
