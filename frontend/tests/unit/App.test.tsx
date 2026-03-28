import { render, screen, waitFor } from '@testing-library/react';

jest.mock('../../src/services/postsApi', () => ({
  listPosts: jest.fn().mockResolvedValue({ items: [], total: 0 }),
  getPostBySlug: jest.fn(),
}));

import App from '../../src/App';

describe('App', () => {
  it('renders application router with blog heading', async () => {
    render(<App />);

    await waitFor(() => {
      expect(screen.getByRole('heading', { name: 'Blog' })).toBeInTheDocument();
    });
  });
});
