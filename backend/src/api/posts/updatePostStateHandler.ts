import { Router, Request, Response } from 'express';
import { authGuard } from '../../security/authGuard.js';
import { validateStateTransition } from '../../publication/stateTransitionRules.js';
import { createPublicationEvent, eventStore } from '../../publication/publicationEventService.js';
import { ApiError } from '../../utils/apiError.js';
import { PublicationState } from '../../publication/types.js';
import { z } from 'zod';

/**
 * Schema for PATCH /posts/{slug}/state request body
 */
const UpdatePostStateSchema = z.object({
  state: z.enum(['draft', 'unpublished', 'published'] as const).describe('Target publication state'),
  reason: z.string().optional().describe('Optional reason for the state change'),
});

type UpdatePostStateRequest = z.infer<typeof UpdatePostStateSchema>;

/**
 * Handler for PATCH /api/posts/{slug}/state
 *
 * Only accessible to authenticated managers (via authGuard middleware)
 * Validates state transitions and records publication events
 */
export async function updatePostStateHandler(
  req: Request<{ slug: string }, unknown, UpdatePostStateRequest>,
  res: Response,
): Promise<void> {
  try {
    const { slug } = req.params;
    const body = UpdatePostStateSchema.parse(req.body);

    if (!slug || typeof slug !== 'string') {
      throw new ApiError('Invalid post slug', 400, 'INVALID_SLUG');
    }

    // Get current post state from store
    // TODO: Load actual post from GitHub/cache
    const currentPost = {
      slug,
      state: 'draft' as PublicationState,
      title: 'Post Title',
      bodyHtmlSanitized: '<p>Content</p>',
      id: 'sha123',
      bodyMarkdown: '# Title\n\nContent',
    };

    // Validate state transition
    const validation = validateStateTransition(currentPost.state, body.state);
    if (!validation.valid) {
      throw new ApiError(
        validation.error || 'Invalid state transition',
        400,
        'INVALID_STATE_TRANSITION',
      );
    }

    // Create publication event with audit trail
    const event = createPublicationEvent(currentPost.state, body.state, 'manager', {
      reason: body.reason,
    });
    eventStore.recordEvent(event);

    // Update post state (would update in database/cache)
    const updatedPost = {
      ...currentPost,
      state: body.state,
      updatedAt: new Date().toISOString(),
    };

    res.status(200).json({
      post: updatedPost,
      event: {
        id: event.id,
        timestamp: event.timestamp,
        actor: event.actor,
        description: event.description,
      },
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      throw new ApiError('Invalid request body', 400, 'VALIDATION_ERROR', {
        details: error.errors,
      });
    }
    throw error;
  }
}

/**
 * Factory to create the route handler
 */
export function createUpdatePostStateRoute(): Router {
  const router = Router();

  /**
   * @patch /api/posts/:slug/state
   * @security bearerAuth
   * Update post publication state (manager only)
   */
  router.patch('/:slug/state', authGuard(), updatePostStateHandler);

  return router;
}
