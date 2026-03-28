import { render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import PostListPage from '../../../../src/features/posts/PostListPage';

jest.mock('../../../../src/services/postsApi', () => ({
  listPosts: jest.fn(),
}));

import { listPosts } from '../../../../src/services/postsApi';

describe('PostListPage', () => {
  it('renders fetched published posts', async () => {
    (listPosts as jest.Mock).mockResolvedValue({
      items: [
        {
          slug: 'hello-world',
          title: 'Hello World',
          excerpt: 'Published excerpt',
          state: 'published',
          publishedAt: '2026-03-28T00:00:00.000Z',
          tags: ['intro'],
        },
      ],
      total: 1,
    });

    render(
      <MemoryRouter>
        <PostListPage />
      </MemoryRouter>,
    );

    await waitFor(() => {
      expect(screen.getByRole('heading', { name: 'Hello World' })).toBeInTheDocument();
    });
  });
});
