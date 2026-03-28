import type { RequestHandler } from 'express';
import { loadPostsFromRepository } from '../../github/contentLoader.js';
import { listPublishedPosts } from '../../publication/postQueryService.js';
import { ApiError, toApiErrorPayload } from '../../utils/apiError.js';
import { PublicationState } from '../../publication/types.js';

/**
 * Query parameters for listing posts
 * - state: filter by specific state (draft, unpublished, published)
 * - showAll: if set by manager, shows all posts regardless of state
 */
interface ListPostsQuery {
  state?: PublicationState;
  showAll?: string;
}

export const listPostsHandler: RequestHandler<unknown, unknown, unknown, ListPostsQuery> = async (
  request,
  response,
) => {
  try {
    const posts = await loadPostsFromRepository();
    
    // Check if manager is requesting all posts (would be set by authGuard in middleware)
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const isManager = (request as any).isManager === true;
    const showAll = request.query.showAll === 'true' && isManager;
    const requestedState = request.query.state;

    let filteredPosts = posts;

    // Filter by state if requested
    if (requestedState && isManager && showAll) {
      filteredPosts = posts.filter((post) => post.state === requestedState);
    } else if (showAll && isManager) {
      // Manager can see all posts in any state
      filteredPosts = posts;
    } else {
      // Default: only show published posts to readers
      filteredPosts = listPublishedPosts(posts);
    }

    const result = filteredPosts.map((post) => ({
      slug: post.slug,
      title: post.title,
      excerpt: post.excerpt,
      state: post.state,
      publishedAt: post.publishedAt,
      tags: post.tags,
    }));

    response.status(200).json({
      items: result,
      total: result.length,
    });
  } catch (error) {
    const payload = toApiErrorPayload(error);
    const statusCode = error instanceof ApiError ? error.statusCode : 500;
    response.status(statusCode).json(payload);
  }
};
