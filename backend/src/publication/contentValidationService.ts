/* eslint-disable @typescript-eslint/no-explicit-any */
import { PostState } from '../domain/post.js';

export interface ValidationResult {
  valid: boolean;
  errors?: string[];
}

export interface ValidatedPost {
  slug: string;
  title: string;
  state: PostState;
  author?: string;
  excerpt?: string;
  tags?: string[];
  publishedAt?: string;
}

const VALID_STATES: PostState[] = ['draft', 'unpublished', 'published'];

/**
 * Validates post frontmatter against required and optional fields
 */
export function validatePostFrontmatter(frontmatter: any): ValidationResult {
  const errors: string[] = [];

  // Validate required fields
  if (!frontmatter || typeof frontmatter !== 'object') {
    return {
      valid: false,
      errors: ['Frontmatter must be an object'],
    };
  }

  if (!frontmatter.slug || typeof frontmatter.slug !== 'string') {
    errors.push('slug');
  }

  if (!frontmatter.title || typeof frontmatter.title !== 'string') {
    errors.push('title');
  }

  if (!frontmatter.state || typeof frontmatter.state !== 'string') {
    errors.push('state');
  } else if (!VALID_STATES.includes(frontmatter.state)) {
    errors.push('state');
  }

  // Validate optional fields if provided (null/undefined is ok)
  if (
    frontmatter.author !== null &&
    frontmatter.author !== undefined &&
    typeof frontmatter.author !== 'string'
  ) {
    errors.push('author must be a string');
  }

  if (
    frontmatter.excerpt !== null &&
    frontmatter.excerpt !== undefined &&
    typeof frontmatter.excerpt !== 'string'
  ) {
    errors.push('excerpt must be a string');
  }

  if (frontmatter.tags !== null && frontmatter.tags !== undefined) {
    if (!Array.isArray(frontmatter.tags)) {
      errors.push('tags must be an array');
    } else if (!frontmatter.tags.every((tag: any) => typeof tag === 'string')) {
      errors.push('all tags must be strings');
    }
  }

  if (
    frontmatter.publishedAt !== null &&
    frontmatter.publishedAt !== undefined &&
    typeof frontmatter.publishedAt !== 'string'
  ) {
    errors.push('publishedAt must be a string');
  }

  return {
    valid: errors.length === 0,
    ...(errors.length > 0 && { errors }),
  };
}

/**
 * Applies sensible defaults to frontmatter, generating missing required fields
 * slug from filename, title from slug, state as 'draft'
 */
export function withFallbacks(content: {
  frontmatter: any;
  filename: string;
}): ValidatedPost {
  const { frontmatter, filename } = content;

  // Generate slug from filename (remove .md extension)
  const defaultSlug = filename.replace(/\.md$/, '').toLowerCase();

  // Generate title from slug (capitalize and replace hyphens with spaces)
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const defaultTitle = (frontmatter?.slug || defaultSlug)
    .split('-')
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    .map((word: any) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');

  const post: ValidatedPost = {
    slug: frontmatter?.slug || defaultSlug,
    title: frontmatter?.title || defaultTitle,
    state: (frontmatter?.state || 'draft') as PostState,
  };

  // Add optional fields if present
  if (frontmatter?.author) {
    post.author = frontmatter.author;
  }

  if (frontmatter?.excerpt) {
    post.excerpt = frontmatter.excerpt;
  }

  if (frontmatter?.tags) {
    post.tags = frontmatter.tags;
  }

  if (frontmatter?.publishedAt) {
    post.publishedAt = frontmatter.publishedAt;
  }

  return post;
}
