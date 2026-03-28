import type { BlogPost } from '../../../src/publication/types.js';
import { listPublishedPosts } from '../../../src/publication/postQueryService.js';

describe('listPublishedPosts', () => {
  it('returns only posts in published state', () => {
    const posts: BlogPost[] = [
      {
        id: '1',
        slug: 'draft-post',
        title: 'Draft Post',
        bodyMarkdown: 'draft',
        state: 'draft',
        tags: [],
        sourcePath: 'content/draft.md',
        assetRefs: [],
        updatedAt: new Date().toISOString(),
      },
      {
        id: '2',
        slug: 'published-post',
        title: 'Published Post',
        bodyMarkdown: 'published',
        state: 'published',
        tags: ['news'],
        sourcePath: 'content/published.md',
        assetRefs: [],
        updatedAt: new Date().toISOString(),
      },
    ];

    const published = listPublishedPosts(posts);

    expect(published).toHaveLength(1);
    expect(published[0]?.slug).toBe('published-post');
  });
});
