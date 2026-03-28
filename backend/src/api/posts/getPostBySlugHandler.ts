import type { RequestHandler } from 'express';
import { loadPostsFromRepository } from '../../github/contentLoader.js';
import { getPublishedPostBySlug } from '../../publication/postQueryService.js';
import { ApiError, toApiErrorPayload } from '../../utils/apiError.js';

export const getPostBySlugHandler: RequestHandler = async (request, response) => {
  try {
    const slugValue = request.params.slug;
    const slug = Array.isArray(slugValue) ? slugValue[0] : slugValue;

    if (!slug) {
      response.status(400).json({
        error: {
          code: 'INVALID_SLUG',
          message: 'Slug is required.',
        },
      });
      return;
    }

    const posts = await loadPostsFromRepository();
    const post = getPublishedPostBySlug(posts, slug);

    if (!post) {
      response.status(404).json({
        error: {
          code: 'POST_NOT_FOUND',
          message: 'Post not found.',
        },
      });
      return;
    }

    response.status(200).json({
      slug: post.slug,
      title: post.title,
      excerpt: post.excerpt,
      state: post.state,
      publishedAt: post.publishedAt,
      tags: post.tags,
      contentHtml: post.bodyHtmlSanitized ?? '',
      sourcePath: post.sourcePath,
    });
  } catch (error) {
    const payload = toApiErrorPayload(error);
    const statusCode = error instanceof ApiError ? error.statusCode : 500;
    response.status(statusCode).json(payload);
  }
};
