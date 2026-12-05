import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';

vi.mock('react-hot-toast', () => {
  const toast = Object.assign(vi.fn(), { error: vi.fn(), success: vi.fn() });
  return { toast };
});
vi.mock('../utils/apiClient', () => ({ analyzeResume: vi.fn() }));
vi.mock('../context/AuthContext', () => ({ useAuth: () => ({ user: { name: 'Ada Lovelace', token: 't' } }) }));

import { toast } from 'react-hot-toast';
import { analyzeResume } from '../utils/apiClient';
import UploadForm from '../components/UploadForm';

function pdf(sizeBytes = 1024, name = 'resume.pdf', type = 'application/pdf') {
  const file = new File(['%PDF-1.4'], name, { type });
  Object.defineProperty(file, 'size', { value: sizeBytes });
  return file;
}

function renderForm(props = {}) {
  const utils = render(
    <MemoryRouter>
      <UploadForm {...props} />
    </MemoryRouter>
  );
  const input = utils.container.querySelector('input[type="file"]');
  const submit = screen.getByRole('button', { name: /analyze my career profile/i });
  return { ...utils, input, submit };
}

describe('UploadForm', () => {
  beforeEach(() => {
    // framer-motion's whileInView needs IntersectionObserver, which jsdom lacks.
    globalThis.IntersectionObserver = class {
      observe() {}
      unobserve() {}
      disconnect() {}
    };
    vi.spyOn(console, 'error').mockImplementation(() => {});
  });

  afterEach(() => {
    vi.clearAllMocks();
    vi.restoreAllMocks();
  });

  it('uploads the PDF with the job description and reports the result', async () => {
    const result = { ats_score: 81 };
    analyzeResume.mockResolvedValue(result);
    const onAnalyze = vi.fn();
    const { input, submit } = renderForm({ onAnalyze });

    const file = pdf();
    fireEvent.change(input, { target: { files: [file] } });
    fireEvent.change(screen.getByPlaceholderText(/paste the job description/i), {
      target: { value: 'Senior Python role' },
    });
    fireEvent.click(submit);

    await waitFor(() => expect(onAnalyze).toHaveBeenCalledWith(result));
    expect(analyzeResume).toHaveBeenCalledWith(file, 'Senior Python role');
    expect(toast.success).toHaveBeenCalledWith('Analysis complete, Ada!');
  });

  it('rejects non-PDF files without calling the backend', () => {
    const { input, submit } = renderForm();
    fireEvent.change(input, { target: { files: [pdf(1024, 'resume.docx', 'application/msword')] } });
    fireEvent.click(submit);

    expect(toast.error).toHaveBeenCalledWith('Please upload a PDF file.');
    expect(analyzeResume).not.toHaveBeenCalled();
  });

  it('rejects files over the backend upload limit before sending them', () => {
    const { input } = renderForm();
    fireEvent.change(input, { target: { files: [pdf(6 * 1024 * 1024)] } });

    expect(toast.error).toHaveBeenCalledWith('File must be under 5 MB.');
    expect(screen.getByText(/max 5 mb/i)).toBeInTheDocument();
  });

  it('explains image-only PDFs instead of a generic failure', async () => {
    analyzeResume.mockRejectedValue(new Error('{"detail":"IMAGE_BASED_RESUME"}'));
    const onStopLoading = vi.fn();
    const { input, submit } = renderForm({ onStopLoading });

    fireEvent.change(input, { target: { files: [pdf()] } });
    fireEvent.click(submit);

    await waitFor(() => expect(onStopLoading).toHaveBeenCalled());
    expect(toast.error).toHaveBeenCalledWith(expect.stringMatching(/image-based or scanned/i));
  });

  it('shows the plan-limit panel when the monthly quota is used up', async () => {
    analyzeResume.mockResolvedValue({ error: 'MONTHLY_LIMIT_EXCEEDED' });
    const onAnalyze = vi.fn();
    const { input, submit } = renderForm({ onAnalyze });

    fireEvent.change(input, { target: { files: [pdf()] } });
    fireEvent.click(submit);

    await waitFor(() =>
      expect(screen.queryByRole('button', { name: /analyze my career profile/i })).not.toBeInTheDocument()
    );
    expect(onAnalyze).not.toHaveBeenCalled();
  });
});
