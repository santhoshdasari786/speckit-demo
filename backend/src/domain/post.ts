/**
 * Domain types for blog posts
 */

export type PostState = 'draft' | 'unpublished' | 'published';

export interface BlogPost {
  slug: string;
  title: string;
  content: string;
  state: PostState;
  author?: string;
  excerpt?: string;
  tags?: string[];
  publishedAt?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface PostSummary {
  slug: string;
  title: string;
  excerpt?: string;
  state: PostState;
  publishedAt?: string;
  author?: string;
  tags?: string[];
}

export interface PostDetail extends BlogPost {
  renderedContent: string;
}
