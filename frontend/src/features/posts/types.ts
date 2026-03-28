export const PUBLICATION_STATES = ['draft', 'unpublished', 'published'] as const;

export type PublicationState = (typeof PUBLICATION_STATES)[number];

export type PostSummary = {
  slug: string;
  title: string;
  excerpt?: string;
  state: PublicationState;
  publishedAt?: string;
  tags: string[];
};

export type PostDetail = PostSummary & {
  contentHtml: string;
  sourcePath: string;
};
