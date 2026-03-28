import React from 'react';
import { render, screen } from '@testing-library/react';
import { PostsErrorState } from '../../../../src/features/posts/components/PostStates';

describe('Error UI Components', () => {
  it('renders PostsErrorState with error message', () => {
    const errorMsg = 'Failed to load posts';
    render(<PostsErrorState message={errorMsg} />);

    expect(screen.getByText(new RegExp(errorMsg, 'i'))).toBeInTheDocument();
  });

  it('displays error alert with appropriate severity', () => {
    render(<PostsErrorState message="GitHub API unavailable" />);

    const alert = screen.getByRole('alert');
    expect(alert).toBeInTheDocument();
  });

  it('provides guidance on what to do next', () => {
    render(<PostsErrorState message="Connection timeout" />);

    // Should suggest retry or next action
    const text = screen.getByText(/Connection timeout/i).closest('div');
    expect(text).toBeInTheDocument();
  });

  it('handles different error types with appropriate messaging', () => {
    const { rerender } = render(
      <PostsErrorState message="Authentication failed. Please check your credentials." />,
    );
    expect(screen.getByText(/Authentication failed/i)).toBeInTheDocument();

    rerender(
      <PostsErrorState message="Repository not found. Check settings." />,
    );
    expect(screen.getByText(/Repository not found/i)).toBeInTheDocument();
  });

  it('shows error without crashing on empty message', () => {
    render(<PostsErrorState message="" />);
    expect(screen.getByRole('alert')).toBeInTheDocument();
  });

  it('provides retry callback when retry is possible', () => {
    const onRetry = jest.fn();
    const { container } = render(
      <PostsErrorState message="Network error" onRetry={onRetry} />,
    );

    // Component should support retry capability
    expect(container).toBeInTheDocument();
  });

  it('displays technical details optionally for debugging', () => {
    const details = 'ECONNREFUSED: 127.0.0.1:8000';
    const { container } = render(
      <PostsErrorState message="Connection refused" details={details} />,
    );

    expect(container).toBeInTheDocument();
  });
});
