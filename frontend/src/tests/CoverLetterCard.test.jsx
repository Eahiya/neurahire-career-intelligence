import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import CoverLetterCard from '../components/CoverLetterCard';

/** A fetch Response whose body streams the given SSE events. */
function sseResponse(events) {
  const encoder = new TextEncoder();
  const body = new ReadableStream({
    start(controller) {
      for (const e of events) controller.enqueue(encoder.encode(`data: ${JSON.stringify(e)}\n\n`));
      controller.close();
    },
  });
  return { ok: true, status: 200, body };
}

describe('CoverLetterCard', () => {
  beforeEach(() => {
    localStorage.clear();
    globalThis.fetch = vi.fn(async () =>
      sseResponse([{ chunk: 'Dear Hiring Manager, ' }, { chunk: 'I am excited.' }, { done: true }])
    );
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('generates a cover letter by streaming from the backend', async () => {
    render(<CoverLetterCard resumeText="Python engineer, 5 years" defaultRole="Backend Engineer" />);

    fireEvent.change(screen.getByPlaceholderText('e.g. Stripe'), { target: { value: 'Acme' } });
    fireEvent.click(screen.getByRole('button', { name: /generate|ignite|create|draft/i }));

    await waitFor(() => expect(globalThis.fetch).toHaveBeenCalledTimes(1));
    const [url, options] = globalThis.fetch.mock.calls[0];
    expect(url).toMatch(/\/api\/cover-letter\/stream$/);
    expect(options.method).toBe('POST');
    expect(options.body.get('role')).toBe('Backend Engineer');
    expect(options.body.get('company')).toBe('Acme');

    await waitFor(() =>
      expect(screen.getByDisplayValue('Dear Hiring Manager, I am excited.')).toBeInTheDocument()
    );
  });

  it('does not call the backend without a company', async () => {
    render(<CoverLetterCard resumeText="resume" defaultRole="Backend Engineer" />);
    fireEvent.click(screen.getByRole('button', { name: /generate|ignite|create|draft/i }));
    expect(globalThis.fetch).not.toHaveBeenCalled();
  });
});
