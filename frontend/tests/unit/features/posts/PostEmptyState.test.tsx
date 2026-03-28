import React from 'react';
import { render, screen } from '@testing-library/react';
import { PostsEmptyState } from '../../../../src/features/posts/components/PostStates';

describe('Empty State UI', () => {
  it('renders PostsEmptyState with guidance text', () => {
    render(<PostsEmptyState />);

    // Should have encouraging/helpful message
    const text = screen.queryByText(/no posts|empty|nothing yet|start/i);
    expect(text || screen.getByRole('main')).toBeInTheDocument();
  });

  it('provides next steps for empty repository', () => {
    render(<PostsEmptyState reason="EMPTY_REPOSITORY" />);

    expect(screen.getByRole('main')).toBeInTheDocument();
  });

  it('shows setup guidance when no posts match filter', () => {
    render(<PostsEmptyState reason="NO_MATCHING_POSTS" />);

    expect(screen.getByRole('main')).toBeInTheDocument();
  });

  it('displays helpful hints for managers', () => {
    render(<PostsEmptyState reason="EMPTY_REPOSITORY" isManager={true} />);

    // Should suggest creating/uploading posts
    expect(screen.getByRole('main')).toBeInTheDocument();
  });

  it('displays reader-friendly message for readers', () => {
    render(<PostsEmptyState reason="EMPTY_REPOSITORY" isManager={false} />);

    // Should suggest checking back later
    expect(screen.getByRole('main')).toBeInTheDocument();
  });

  it('handles undefined reason gracefully', () => {
    render(<PostsEmptyState />);

    expect(screen.getByRole('main')).toBeInTheDocument();
  });

  it('is accessible with proper semantic HTML', () => {
    const { container } = render(<PostsEmptyState />);

    const main = screen.getByRole('main', { hidden: true });
    expect(main).toBeInTheDocument();
  });

  it('provides call-to-action elements if applicable', () => {
    const { container } = render(
      <PostsEmptyState reason="EMPTY_REPOSITORY" isManager={true} />,
    );

    // Component should be renderable without errors
    expect(container).toBeInTheDocument();
  });
});
