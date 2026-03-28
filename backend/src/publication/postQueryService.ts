import type { BlogPost } from './types.js';

export const listPublishedPosts = (posts: BlogPost[]): BlogPost[] => {
  return posts.filter((post) => post.state === 'published');
};

export const getPublishedPostBySlug = (posts: BlogPost[], slug: string): BlogPost | null => {
  return posts.find((post) => post.slug === slug && post.state === 'published') ?? null;
};
