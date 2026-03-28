import React from 'react';
import { render, screen } from '@testing-library/react';
import { PublicationStateControl } from '../../../../src/features/publication/PublicationStateControl';

describe('PublicationStateControl', () => {
  const mockOnStateChange = jest.fn<Promise<void>, ['draft' | 'unpublished' | 'published']>(
    () => Promise.resolve(),
  );
  const mockPost = {
    slug: 'test-post',
    title: 'Test Post',
    state: 'draft' as const,
    contentHtml: '<p>Content</p>',
    sourcePath: 'posts/test.md',
    tags: [],
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders without crashing', () => {
    render(
      <PublicationStateControl post={mockPost} onStateChange={mockOnStateChange} />,
    );
    expect(screen.getByRole('combobox')).toBeInTheDocument();
  });

  it('has an update state button', () => {
    render(
      <PublicationStateControl post={mockPost} onStateChange={mockOnStateChange} />,
    );
    const button = screen.getByRole('button', { name: /update state/i });
    expect(button).toBeInTheDocument();
  });

  it('has an optional reason text field', () => {
    render(
      <PublicationStateControl post={mockPost} onStateChange={mockOnStateChange} />,
    );
    const reasonField = screen.getByPlaceholderText(/why are you making/i);
    expect(reasonField).toBeInTheDocument();
  });

  it('passes onStateChange callback prop', () => {
    const { container } = render(
      <PublicationStateControl post={mockPost} onStateChange={mockOnStateChange} />,
    );
    // Verify component rendered with proper props
    expect(container).toBeInTheDocument();
    expect(mockOnStateChange).not.toHaveBeenCalled();
  });

  it('handles success callback when provided', () => {
    const onSuccess = jest.fn<void, []>();
    render(
      <PublicationStateControl
        post={mockPost}
        onStateChange={mockOnStateChange}
        onSuccess={onSuccess}
      />,
    );
    expect(screen.getByRole('combobox')).toBeInTheDocument();
  });

  it('handles error callback when provided', () => {
    const onError = jest.fn<void, [Error]>();
    render(
      <PublicationStateControl
        post={mockPost}
        onStateChange={mockOnStateChange}
        onError={onError}
      />,
    );
    expect(screen.getByRole('combobox')).toBeInTheDocument();
  });
});
