import type { PostDetail, PostSummary } from '../features/posts/types';

type ListPostsResponse = {
  items: PostSummary[];
  total: number;
};

const parseResponse = async <T>(response: Response): Promise<T> => {
  if (!response.ok) {
    throw new Error(`Request failed with status ${response.status}`);
  }

  return (await response.json()) as T;
};

export const listPosts = async (): Promise<ListPostsResponse> => {
  const response = await fetch('/api/posts', {
    method: 'GET',
    headers: {
      Accept: 'application/json',
    },
  });

  return parseResponse<ListPostsResponse>(response);
};

export const getPostBySlug = async (slug: string): Promise<PostDetail> => {
  const response = await fetch(`/api/posts/${encodeURIComponent(slug)}`, {
    method: 'GET',
    headers: {
      Accept: 'application/json',
    },
  });

  return parseResponse<PostDetail>(response);
};
