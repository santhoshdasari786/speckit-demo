import { createBrowserRouter } from 'react-router-dom';
import PostDetailPage from '../features/posts/PostDetailPage';
import PostListPage from '../features/posts/PostListPage';

export const appRouter = createBrowserRouter([
  {
    path: '/',
    element: <PostListPage />,
  },
  {
    path: '/posts/:slug',
    element: <PostDetailPage />,
  },
]);
