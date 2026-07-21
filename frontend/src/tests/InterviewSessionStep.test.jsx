import React from 'react';
import { render, screen } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import InterviewSessionStep from '../components/aiInterview/InterviewSessionStep';

// Mock MediaPipe and Monaco Editor to prevent errors in test env
vi.mock('@mediapipe/tasks-vision', () => ({
  FilesetResolver: { forVisionTasks: vi.fn() },
  FaceLandmarker: { createFromOptions: vi.fn() }
}));

vi.mock('@monaco-editor/react', () => {
  return {
    default: () => <div>Mocked Editor</div>
  };
});

describe('InterviewSessionStep', () => {
  it('renders the session interface correctly', () => {
    const mockConfig = { roleTitle: 'Frontend Developer', video: false };
    
    render(
      <InterviewSessionStep 
        config={mockConfig}
        chatHistory={[]}
        evaluations={[]}
        typedMessage="Welcome!"
        isTyping={true}
        userAnswer=""
        setUserAnswer={vi.fn()}
        onSubmitAnswer={vi.fn()}
        onEndSession={vi.fn()}
        sessionTime={120}
        formatTime={(t) => t.toString()}
        isRecording={false}
        onToggleRecord={vi.fn()}
      />
    );

    // Assert the End Assessment button is present
    expect(screen.getByText('End Assessment')).toBeInTheDocument();
  });
});
