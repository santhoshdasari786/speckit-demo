/* eslint-disable @typescript-eslint/no-explicit-any */
import { validatePostFrontmatter, withFallbacks } from '../../../src/publication/contentValidationService.js';

describe('Content Validation Service', () => {
  describe('validatePostFrontmatter', () => {
    it('validates required fields: slug, title, state', () => {
      const frontmatter = {
        slug: 'valid-post',
        title: 'Valid Title',
        state: 'published',
      };

      const result = validatePostFrontmatter(frontmatter);
      expect(result.valid).toBe(true);
    });

    it('rejects missing slug field', () => {
      const frontmatter = {
        title: 'Title Only',
        state: 'published',
      };

      const result = validatePostFrontmatter(frontmatter);
      expect(result.valid).toBe(false);
      expect(result.errors).toContain('slug');
    });

    it('rejects missing title field', () => {
      const frontmatter = {
        slug: 'no-title',
        state: 'published',
      };

      const result = validatePostFrontmatter(frontmatter);
      expect(result.valid).toBe(false);
      expect(result.errors).toContain('title');
    });

    it('rejects invalid state value', () => {
      const frontmatter = {
        slug: 'bad-state',
        title: 'Title',
        state: 'invalid_state',
      };

      const result = validatePostFrontmatter(frontmatter);
      expect(result.valid).toBe(false);
      expect(result.errors).toContain('state');
    });

    it('accepts optional fields: author, excerpt, tags, publishedAt', () => {
      const frontmatter = {
        slug: 'full-post',
        title: 'Full Post',
        state: 'published',
        author: 'John Doe',
        excerpt: 'A brief excerpt',
        tags: ['javascript', 'typescript'],
        publishedAt: '2026-01-01T12:00:00Z',
      };

      const result = validatePostFrontmatter(frontmatter);
      expect(result.valid).toBe(true);
    });

    it('handles null/undefined values gracefully', () => {
      const frontmatter = {
        slug: 'test',
        title: 'Test',
        state: 'draft',
        author: null,
        excerpt: undefined,
      };

      const result = validatePostFrontmatter(frontmatter);
      expect(result.valid).toBe(true);
    });
  });

  describe('withFallbacks', () => {
    it('provides default slug from filename if missing', () => {
      const content = {
        frontmatter: {
          title: 'A Post',
          state: 'published',
        },
        filename: 'my-article',
      };

      const result = withFallbacks(content);
      expect(result.slug).toBe('my-article');
    });

    it('provides default title from slug if missing', () => {
      const content = {
        frontmatter: {
          slug: 'my-article',
          state: 'published',
        },
        filename: 'my-article',
      };

      const result = withFallbacks(content);
      expect(result.title).toBeDefined();
    });

    it('provides default state as "draft" if missing', () => {
      const content = {
        frontmatter: {
          slug: 'test',
          title: 'Test',
        },
        filename: 'test',
      };

      const result = withFallbacks(content);
      expect(result.state).toBe('draft');
    });

    it('preserves explicitly set values over fallbacks', () => {
      const content = {
        frontmatter: {
          slug: 'explicit-slug',
          title: 'Explicit Title',
          state: 'published',
        },
        filename: 'different-name',
      };

      const result = withFallbacks(content);
      expect(result.slug).toBe('explicit-slug');
      expect(result.title).toBe('Explicit Title');
      expect(result.state).toBe('published');
    });

    it('handles malformed YAML gracefully with fallbacks', () => {
      const content = {
        frontmatter: {} as any,
        filename: 'fallback-post',
      };

      const result = withFallbacks(content);
      expect(result.slug).toBeDefined();
      expect(result.title).toBeDefined();
      expect(result.state).toBe('draft');
    });
  });
});
