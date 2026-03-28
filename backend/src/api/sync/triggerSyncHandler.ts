import type { Request, Response } from 'express';
// eslint-disable-next-line @typescript-eslint/no-unused-vars
import { authGuard } from '../../security/authGuard.js';
import { ApiError } from '../../utils/apiError.js';
import { loadPostsFromRepository } from '../../github/contentLoader.js';

/**
 * Handler for POST /api/sync
 * Triggers a refresh of content from GitHub repository
 * Only accessible to authenticated managers (via authGuard middleware)
 */
export async function triggerSyncHandler(_req: Request, res: Response): Promise<void> {
  try {
    // Load posts from repository (this triggers a fresh fetch from GitHub)
    const posts = await loadPostsFromRepository();

    if (!posts || posts.length === 0) {
      res.status(200).json({
        success: true,
        message: 'Sync completed. No posts found in repository.',
        syncedAt: new Date().toISOString(),
        postsCount: 0,
      });
      return;
    }

    res.status(200).json({
      success: true,
      message: `Sync completed. Found ${posts.length} post(s) in repository.`,
      syncedAt: new Date().toISOString(),
      postsCount: posts.length,
      posts: posts.map((p: { slug: string; title: string; state: string }) => ({
        slug: p.slug,
        title: p.title,
        state: p.state,
      })),
    });
  } catch (err: unknown) {
    if (err instanceof ApiError) {
      res.status(err.statusCode).json({
        success: false,
        message: err.message,
        error: err.code,
      });
    } else if (err instanceof Error) {
      res.status(500).json({
        success: false,
        message: 'Sync failed due to internal error',
        error: err.message,
      });
    } else {
      res.status(500).json({
        success: false,
        message: 'Sync failed due to internal error',
        error: 'Unknown error',
      });
    }
  }
}


