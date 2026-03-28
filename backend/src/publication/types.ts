export const PUBLICATION_STATES = ['draft', 'unpublished', 'published'] as const;

export type PublicationState = (typeof PUBLICATION_STATES)[number];

export type BlogPost = {
  id: string;
  slug: string;
  title: string;
  excerpt?: string;
  bodyMarkdown: string;
  bodyHtmlSanitized?: string;
  state: PublicationState;
  tags: string[];
  author?: string;
  publishedAt?: string;
  sourcePath: string;
  assetRefs: string[];
  updatedAt: string;
};

export type PublicationEvent = {
  id: string;
  postId: string;
  slug: string;
  previousState: PublicationState;
  newState: PublicationState;
  changedBy: string;
  changedAt: string;
  reason?: string;
};
