import { render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import PostDetailPage from '../../../../src/features/posts/PostDetailPage';

jest.mock('../../../../src/services/postsApi', () => ({
  getPostBySlug: jest.fn(),
}));

import { getPostBySlug } from '../../../../src/services/postsApi';

describe('PostDetailPage', () => {
  it('renders post detail html content', async () => {
    (getPostBySlug as jest.Mock).mockResolvedValue({
      slug: 'hello-world',
      title: 'Hello World',
      excerpt: 'Published excerpt',
      state: 'published',
      publishedAt: '2026-03-28T00:00:00.000Z',
      tags: ['intro'],
      contentHtml: '<p>Hello from markdown</p>',
      sourcePath: 'content/posts/hello-world.md',
    });

    render(
      <MemoryRouter initialEntries={['/posts/hello-world']}>
        <Routes>
          <Route path="/posts/:slug" element={<PostDetailPage />} />
        </Routes>
      </MemoryRouter>,
    );

    await waitFor(() => {
      expect(screen.getByRole('heading', { name: 'Hello World' })).toBeInTheDocument();
    });

    expect(screen.getByText('Hello from markdown')).toBeInTheDocument();
  });
});
