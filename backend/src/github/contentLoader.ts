import matter from 'gray-matter';
import { marked } from 'marked';
import { sanitizeRenderedHtml } from '../publication/markdownSanitizer.js';
import type { BlogPost, PublicationState } from '../publication/types.js';
import { githubRequest } from './client.js';
import { readEnvironment } from '../security/env.js';

type GitHubContentFile = {
  name: string;
  path: string;
  sha: string;
  type: 'file' | 'dir';
  download_url: string | null;
};

type GitHubContentResponse = {
  content?: string;
  encoding?: string;
  path: string;
  sha: string;
};

const toPublicationState = (value: unknown): PublicationState => {
  if (value === 'draft' || value === 'unpublished' || value === 'published') {
    return value;
  }

  return 'draft';
};

const decodeContent = (encoded: string): string => {
  return Buffer.from(encoded, 'base64').toString('utf8');
};

const parseMarkdownFile = (filePath: string, markdown: string, sha: string): BlogPost => {
  const { data, content } = matter(markdown);
  const state = toPublicationState(data.state);
  const slug = typeof data.slug === 'string' && data.slug.length > 0 ? data.slug : filePath.split('/').pop()?.replace(/\.md$/i, '') ?? sha;
  const title = typeof data.title === 'string' && data.title.length > 0 ? data.title : slug;
  const publishedAt = typeof data.publishedAt === 'string' ? data.publishedAt : undefined;
  const excerpt = typeof data.excerpt === 'string' ? data.excerpt : undefined;
  const author = typeof data.author === 'string' ? data.author : undefined;
  const tags = Array.isArray(data.tags) ? data.tags.filter((tag): tag is string => typeof tag === 'string') : [];
  const html = marked.parse(content);

  return {
    id: sha,
    slug,
    title,
    ...(excerpt ? { excerpt } : {}),
    bodyMarkdown: content,
    bodyHtmlSanitized: sanitizeRenderedHtml(typeof html === 'string' ? html : ''),
    state,
    tags,
    ...(author ? { author } : {}),
    ...(publishedAt ? { publishedAt } : {}),
    sourcePath: filePath,
    assetRefs: [],
    updatedAt: new Date().toISOString(),
  };
};

export const loadPostsFromRepository = async (): Promise<BlogPost[]> => {
  const environment = readEnvironment();
  const encodedPath = encodeURIComponent(environment.GITHUB_CONTENT_PATH);

  const files = await githubRequest<GitHubContentFile[]>(
    `/repos/${environment.GITHUB_OWNER}/${environment.GITHUB_REPO}/contents/${encodedPath}?ref=${environment.GITHUB_BRANCH}`,
  );

  const markdownFiles = files.filter((file) => file.type === 'file' && file.name.endsWith('.md'));

  const posts = await Promise.all(
    markdownFiles.map(async (file) => {
      const encodedFilePath = encodeURIComponent(file.path);
      const fileResponse = await githubRequest<GitHubContentResponse>(
        `/repos/${environment.GITHUB_OWNER}/${environment.GITHUB_REPO}/contents/${encodedFilePath}?ref=${environment.GITHUB_BRANCH}`,
      );

      if (fileResponse.encoding !== 'base64' || !fileResponse.content) {
        throw new Error(`Unsupported GitHub file encoding for ${file.path}`);
      }

      const markdown = decodeContent(fileResponse.content);
      return parseMarkdownFile(file.path, markdown, file.sha);
    }),
  );

  return posts;
};
